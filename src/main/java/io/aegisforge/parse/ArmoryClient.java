package io.aegisforge.parse;

import java.net.http.HttpClient;
import java.time.Duration;
import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClient;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

/**
 * Opt-in Battle.net client. Keys come only from the environment (the gitignored .env through
 * Compose) and never reach the browser. Uses the client-credentials flow and sends only the
 * realm, character name, namespace and locale.
 */
@Component
class ArmoryClient {
    /** Settings from environment variables. Defaults follow the 20 December 2026 spike in ROADMAP.md. */
    record Settings(String clientId, String clientSecret, String apiHost, String oauthHost, String namespace) {
        boolean configured() {
            return clientId != null && !clientId.isBlank() && clientSecret != null && !clientSecret.isBlank();
        }

        static Settings from(Environment env) {
            return new Settings(env.getProperty("BLIZZARD_CLIENT_ID"), env.getProperty("BLIZZARD_CLIENT_SECRET"),
                    env.getProperty("BLIZZARD_API_HOST", "https://us.api.blizzard.com"),
                    env.getProperty("BLIZZARD_OAUTH_HOST", "https://oauth.battle.net"),
                    env.getProperty("BLIZZARD_PROFILE_NAMESPACE", "profile-forever-us"));
        }
    }

    /** No keys configured: HTTP 503. */
    static final class Unavailable extends RuntimeException {
        Unavailable(String message) { super(message); }
    }

    /** Character not found or not public: HTTP 404. */
    static final class NotFound extends RuntimeException {
        NotFound(String message) { super(message); }
    }

    /** Battle.net failed, refused the keys or answered in an unexpected format: HTTP 502. */
    static final class Upstream extends RuntimeException {
        Upstream(String message) { super(message); }
    }

    private record Token(@JsonProperty("access_token") String accessToken, @JsonProperty("expires_in") long expiresIn) {}

    private static final JsonMapper JSON = JsonMapper.builder()
            .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();
    /** Largest equipment body read, in bytes. A longer one is abandoned while streaming. */
    static final int MAX_BODY = 2_000_000;
    /** Largest token body read, in bytes. */
    static final int MAX_TOKEN_BODY = 65_536;
    private final Settings settings;
    private final RestClient http;
    private String token;
    private Instant expires = Instant.EPOCH;

    @Autowired
    ArmoryClient(Environment env) {
        this(Settings.from(env), RestClient.builder().requestFactory(timeouts()));
    }

    ArmoryClient(Settings settings, RestClient.Builder builder) {
        this.settings = settings;
        this.http = builder.build();
    }

    private static JdkClientHttpRequestFactory timeouts() {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(3)).followRedirects(HttpClient.Redirect.NEVER).build());
        factory.setReadTimeout(Duration.ofSeconds(8));
        return factory;
    }

    String namespace() {
        return settings.namespace();
    }

    /** Raw equipment JSON. Forever is realmless: the realm {@code forever} drops the realm segment. */
    String equipment(String realm, String name) {
        if (!settings.configured()) {
            throw new Unavailable("Armory sync is off. Add BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET to .env "
                    + "and restart Compose, or paste an armory export instead.");
        }
        String bearer = token();
        var spec = "forever".equals(realm)
                ? http.get().uri(settings.apiHost() + "/profile/wow/character/{name}/equipment?namespace={ns}&locale=en_US",
                        name, settings.namespace())
                : http.get().uri(settings.apiHost() + "/profile/wow/character/{realm}/{name}/equipment?namespace={ns}&locale=en_US",
                        realm, name, settings.namespace());
        try {
            String body = spec.header("Authorization", "Bearer " + bearer).accept(MediaType.APPLICATION_JSON)
                    .exchange((req, res) -> {
                        int code = res.getStatusCode().value();
                        if (code == 404) {
                            throw new NotFound("No public armory profile for that character in " + settings.namespace() + ".");
                        }
                        if (code == 401 || code == 403) {
                            clearToken();
                            throw new Upstream("Battle.net refused the request. Check the keys and the namespace.");
                        }
                        if (res.getStatusCode().isError()) throw new Upstream("Battle.net returned HTTP " + code + ".");
                        return BoundedBody.read(res, MAX_BODY);
                    });
            if (body == null || body.isEmpty()) throw new Upstream("The armory response was empty or too large.");
            return body;
        } catch (RestClientException e) {
            throw new Upstream("Battle.net did not answer in time or sent an unreadable response.");
        }
    }

    private synchronized void clearToken() {
        token = null;
        expires = Instant.EPOCH;
    }

    private synchronized String token() {
        if (token != null && Instant.now().isBefore(expires)) return token;
        try {
            String body = http.post().uri(settings.oauthHost() + "/token")
                    .headers(h -> h.setBasicAuth(settings.clientId(), settings.clientSecret()))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body("grant_type=client_credentials")
                    .exchange((req, res) -> {
                        if (res.getStatusCode().isError()) {
                            throw new Upstream(res.getStatusCode().value() == HttpStatus.UNAUTHORIZED.value()
                                    ? "Battle.net rejected the client keys." : "Battle.net could not issue a token.");
                        }
                        return BoundedBody.read(res, MAX_TOKEN_BODY);
                    });
            if (body == null) throw new Upstream("Battle.net issued an unreadable token.");
            Token t = JSON.readValue(body, Token.class);
            if (t == null || t.accessToken() == null || t.accessToken().isBlank()) throw new Upstream("Battle.net issued no token.");
            token = t.accessToken();
            expires = Instant.now().plusSeconds(Math.max(0, t.expiresIn() - 60));
            return token;
        } catch (JacksonException e) {
            throw new Upstream("Battle.net issued an unreadable token.");
        } catch (RestClientException e) {
            throw new Upstream("Battle.net did not answer in time or sent an unreadable token response.");
        }
    }
}
