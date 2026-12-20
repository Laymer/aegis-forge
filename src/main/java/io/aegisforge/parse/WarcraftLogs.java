package io.aegisforge.parse;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Opt-in Warcraft Logs v2 client. Keys come only from the environment (the gitignored .env
 * through Compose) and never reach the browser. Public report data uses the
 * client-credentials flow. Only the report code, fight IDs and actor IDs are sent.
 */
@Component
public final class WarcraftLogs {
    /** Exactly 16 letters and digits, the form used in report URLs. */
    static final Pattern CODE = Pattern.compile("[A-Za-z0-9]{16}");
    private static final Pattern HOST = Pattern.compile("([a-z0-9-]+\\.)*warcraftlogs\\.com");
    /** Bounds the GraphQL calls one import can make. */
    static final int MAX_PULLS = 12;
    /**
     * No new fight query starts after this. With the 15 s read timeout one import ends within
     * about 50 s, inside the 60 s NGINX proxy_read_timeout.
     */
    static final Duration BUDGET = Duration.ofSeconds(30);

    /** Kills only, with the Player actors and per-fight roles that identify Protection Warriors. */
    static final String REPORT_QUERY = """
            query Report($code: String!) {
              reportData { report(code: $code) {
                code title
                fights(killType: Kills) { id encounterID name kill startTime endTime size difficulty friendlyPlayers }
                masterData { actors(type: "Player") { id name subType } }
                playerDetails(killType: Kills)
              } }
            }""";

    /** One pull for one actor: damage, casts, damage taken, rage (resource 1) and gear. */
    static final String FIGHT_QUERY = """
            query Fight($code: String!, $fights: [Int]!, $actor: Int!) {
              reportData { report(code: $code) {
                damage: table(dataType: DamageDone, fightIDs: $fights, sourceID: $actor)
                casts: table(dataType: Casts, fightIDs: $fights, sourceID: $actor)
                taken: table(dataType: DamageTaken, fightIDs: $fights, sourceID: $actor)
                rage: table(dataType: Resources, fightIDs: $fights, sourceID: $actor, abilityID: 1)
                summary: table(dataType: Summary, fightIDs: $fights, sourceID: $actor)
              } }
            }""";

    /** Sends one GraphQL document and returns the parsed JSON body. Tests replace it. */
    @FunctionalInterface
    interface Transport {
        JsonNode post(String query, Map<String, Object> variables);
    }

    /** The API rejects the request with this status and a readable message. */
    static final class Failure extends RuntimeException {
        final int status;
        Failure(int status, String message) {
            super(message);
            this.status = status;
        }
    }

    private final String host;
    private final Transport transport;
    private final Duration budget;

    @Autowired
    WarcraftLogs(@Value("${WCL_CLIENT_ID:}") String id, @Value("${WCL_CLIENT_SECRET:}") String secret,
            @Value("${WCL_HOST:www.warcraftlogs.com}") String host) {
        this.host = HOST.matcher(host).matches() ? host : "www.warcraftlogs.com";
        this.transport = id.isBlank() || secret.isBlank() ? null : new Http(this.host, id, secret);
        this.budget = BUDGET;
    }

    WarcraftLogs(String host, Transport transport) {
        this(host, transport, BUDGET);
    }

    WarcraftLogs(String host, Transport transport, Duration budget) {
        this.host = host;
        this.transport = transport;
        this.budget = budget;
    }

    String host() {
        return host;
    }

    boolean configured() {
        return transport != null;
    }

    LogsMapper.LogReport report(String code) {
        if (code == null || !CODE.matcher(code).matches()) {
            throw new IllegalArgumentException("Use the 16-letter report code from the Warcraft Logs address.");
        }
        if (transport == null) {
            throw new Failure(503, "Warcraft Logs import is off. Add WCL_CLIENT_ID and WCL_CLIENT_SECRET to .env and restart, or paste an import instead.");
        }
        long deadline = System.nanoTime() + budget.toNanos();
        JsonNode report = data(transport.post(REPORT_QUERY, Map.of("code", code)));
        var pulls = LogsMapper.pulls(report);
        var fights = new ArrayList<LogsMapper.LogFight>();
        for (var pull : pulls.subList(0, Math.min(pulls.size(), MAX_PULLS))) {
            if (!fights.isEmpty() && System.nanoTime() - deadline > 0) break;
            JsonNode tables = data(transport.post(FIGHT_QUERY,
                    Map.of("code", code, "fights", List.of(pull.fight()), "actor", pull.actor())));
            fights.add(LogsMapper.fight(report, pull, tables));
        }
        return new LogsMapper.LogReport(LogsMapper.FORMAT, code, LogsMapper.text(report.path("title")), host,
                List.copyOf(fights), pulls.size() > fights.size());
    }

    private static JsonNode data(JsonNode body) {
        JsonNode errors = body.path("errors");
        if (errors.isArray() && !errors.isEmpty()) {
            String message = LogsMapper.text(errors.get(0).path("message")).toLowerCase();
            if (message.contains("does not exist")) throw new Failure(404, "Warcraft Logs has no public report with that code on this host.");
            if (message.contains("permission") || message.contains("private")) throw new Failure(403, "That report is private.");
            throw new Failure(502, "Warcraft Logs rejected the query. Try again later.");
        }
        JsonNode report = body.path("data").path("reportData").path("report");
        if (!report.isObject()) throw new Failure(404, "Warcraft Logs has no public report with that code on this host.");
        return report;
    }

    /** Largest GraphQL body read, in bytes. A longer one is abandoned while streaming. */
    static final int MAX_BODY = 8_000_000;
    /** Largest token body read, in bytes. */
    static final int MAX_TOKEN_BODY = 65_536;
    private static final String UNREACHABLE = "Warcraft Logs is unreachable or rate limited. Try again later.";

    /** RestClient transport with timeouts and a cached client-credentials token. */
    static final class Http implements Transport {
        private final RestClient rest;
        private final URI token, api;
        private final String basic;
        private final JsonMapper json = JsonMapper.builder().build();
        private String bearer;
        private Instant expires = Instant.EPOCH;

        Http(String host, String id, String secret) {
            this(host, id, secret, RestClient.builder().requestFactory(timeouts()));
        }

        Http(String host, String id, String secret, RestClient.Builder builder) {
            rest = builder.build();
            token = URI.create("https://" + host + "/oauth/token");
            api = URI.create("https://" + host + "/api/v2/client");
            basic = "Basic " + Base64.getEncoder().encodeToString((id + ":" + secret).getBytes(StandardCharsets.UTF_8));
        }

        private static SimpleClientHttpRequestFactory timeouts() {
            var factory = new SimpleClientHttpRequestFactory();
            factory.setConnectTimeout(Duration.ofSeconds(5));
            factory.setReadTimeout(Duration.ofSeconds(15));
            return factory;
        }

        private synchronized String bearer() {
            if (bearer != null && Instant.now().isBefore(expires)) return bearer;
            try {
                String text = rest.post().uri(token).header("Authorization", basic)
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                        .body("grant_type=client_credentials")
                        .exchange((req, res) -> res.getStatusCode().isError() ? null : BoundedBody.read(res, MAX_TOKEN_BODY));
                if (text == null) throw new Failure(502, "Warcraft Logs refused the API keys or is unreachable.");
                JsonNode body = json.readTree(text);
                bearer = body.path("access_token").asString();
                if (bearer.isBlank()) throw new Failure(502, "Warcraft Logs returned no access token.");
                expires = Instant.now().plusSeconds(Math.max(60, body.path("expires_in").asLong(3600) - 60));
                return bearer;
            } catch (RestClientException | JacksonException error) {
                throw new Failure(502, "Warcraft Logs refused the API keys or is unreachable.");
            }
        }

        private synchronized void forget() {
            bearer = null;
        }

        @Override
        public JsonNode post(String query, Map<String, Object> variables) {
            try {
                String body = rest.post().uri(api).header("Authorization", "Bearer " + bearer())
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(json.writeValueAsString(Map.of("query", query, "variables", variables)))
                        .exchange((req, res) -> {
                            if (res.getStatusCode().isError()) {
                                // A revoked or expired token gets a fresh one on the next import.
                                if (res.getStatusCode().value() == 401) forget();
                                throw new Failure(502, UNREACHABLE);
                            }
                            return BoundedBody.read(res, MAX_BODY);
                        });
                if (body == null) throw new Failure(502, UNREACHABLE);
                return json.readTree(body);
            } catch (RestClientException | JacksonException error) {
                throw new Failure(502, UNREACHABLE);
            }
        }
    }
}
