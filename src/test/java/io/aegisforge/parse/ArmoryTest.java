package io.aegisforge.parse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.ExpectedCount;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.client.RestClient;

/** No network: Battle.net is replaced by MockRestServiceServer and a SYNTHETIC fixture. */
class ArmoryTest {
    private static final GearCatalog CATALOG = new GearCatalog();
    private static final String TOKEN = "{\"access_token\":\"synthetic-token\",\"token_type\":\"bearer\",\"expires_in\":86399}";
    private static final ArmoryClient.Settings KEYS = new ArmoryClient.Settings("synthetic-id", "synthetic-secret",
            "https://api.test.invalid", "https://oauth.test.invalid", "profile-forever-us");
    private static final ArmoryClient.Settings NO_KEYS = new ArmoryClient.Settings(null, " ",
            "https://api.test.invalid", "https://oauth.test.invalid", "profile-forever-us");

    private static String fixture() throws IOException {
        try (var in = ArmoryTest.class.getResourceAsStream("/armory/synthetic-equipment.json")) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private static MockMvc mvc(ArmoryClient client) {
        return MockMvcBuilders.standaloneSetup(new ArmoryController(CATALOG, client)).build();
    }

    @Test
    void mapsTheSyntheticResponseOntoSeventeenSlots() throws IOException {
        var r = ArmoryMapper.map(fixture(), "forever", "example-tank", "profile-forever-us", CATALOG);
        assertEquals("Example Tank", r.name());
        assertEquals(17, r.ids().size());
        assertEquals(12640, r.ids().get(0));
        assertNull(r.ids().get(3));
        assertEquals(1169, r.ids().get(15));
        assertEquals(List.of(new ArmoryMapper.Missing(3, "Back", 999999001, "Synthetic item 3")), r.missing());
        assertEquals(List.of("SHIRT", "TABARD"), r.ignored());
        assertEquals(List.of(), r.issues());
    }

    @Test
    void rejectsUnexpectedUpstreamJson() {
        assertThrows(ArmoryClient.Upstream.class, () -> ArmoryMapper.map("{", "forever", "x", "ns", CATALOG));
        assertThrows(ArmoryClient.Upstream.class, () -> ArmoryMapper.map("{\"character\":{}}", "forever", "x", "ns", CATALOG));
    }

    @Test
    void wrongSlotItemsAreIssuesNotMissing() {
        String body = "{\"equipped_items\":[{\"item\":{\"id\":1169},\"slot\":{\"type\":\"HEAD\"}},"
                + "{\"item\":{\"id\":-4},\"slot\":{\"type\":\"NECK\"}},{\"slot\":{\"type\":\"BACK\"}}]}";
        var r = ArmoryMapper.map(body, "forever", "example-tank", "ns", CATALOG);
        assertNull(r.ids().get(0));
        assertEquals(List.of(), r.missing());
        assertEquals(List.of("Head: item 1169 belongs to another slot", "Neck: invalid item ID", "Back: invalid item ID"),
                r.issues());
        assertEquals("example-tank", r.name());
    }

    @Test
    void answers503WithoutKeysAndValidatesFirst() throws Exception {
        var builder = RestClient.builder();
        var server = MockRestServiceServer.bindTo(builder).build();
        var mvc = mvc(new ArmoryClient(NO_KEYS, builder));
        mvc.perform(get("/api/v1/armory/forever/example-tank")).andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.error").value(org.hamcrest.Matchers.containsString("BLIZZARD_CLIENT_ID")));
        for (String bad : List.of("/api/v1/armory/forever/a", "/api/v1/armory/forever/name1",
                "/api/v1/armory/forever/a-b-c", "/api/v1/armory/Bad_Realm/example", "/api/v1/armory/forever/averyveryverylongname",
                "/api/v1/armory/forever/example%2E%2E", "/api/v1/armory/-x/example")) {
            mvc.perform(get(bad)).andExpect(status().isBadRequest());
        }
        server.verify(); // no request reached Battle.net
    }

    @Test
    void fetchesWithClientCredentialsAndReusesTheToken() throws Exception {
        var builder = RestClient.builder();
        var server = MockRestServiceServer.bindTo(builder).build();
        server.expect(ExpectedCount.once(), requestTo("https://oauth.test.invalid/token"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Basic c3ludGhldGljLWlkOnN5bnRoZXRpYy1zZWNyZXQ="))
                .andExpect(content().string("grant_type=client_credentials"))
                .andRespond(withSuccess(TOKEN, MediaType.APPLICATION_JSON));
        server.expect(ExpectedCount.twice(), requestTo(
                        "https://api.test.invalid/profile/wow/character/example-tank/equipment?namespace=profile-forever-us&locale=en_US"))
                .andExpect(header("Authorization", "Bearer synthetic-token"))
                .andRespond(withSuccess(fixture(), MediaType.APPLICATION_JSON));
        var mvc = mvc(new ArmoryClient(KEYS, builder));
        for (int i = 0; i < 2; i++) {
            mvc.perform(get("/api/v1/armory/forever/Example-Tank")).andExpect(status().isOk())
                    .andExpect(jsonPath("$.ids[0]").value(12640))
                    .andExpect(jsonPath("$.ids[3]").doesNotExist())
                    .andExpect(jsonPath("$.missing[0].id").value(999999001))
                    .andExpect(jsonPath("$.namespace").value("profile-forever-us"));
        }
        server.verify();
    }

    @Test
    void keepsTheRealmSegmentForOtherRealmsAndMapsErrors() throws Exception {
        var builder = RestClient.builder();
        var server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://oauth.test.invalid/token")).andRespond(withSuccess(TOKEN, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.test.invalid/profile/wow/character/some-realm/example/equipment?namespace=profile-forever-us&locale=en_US"))
                .andRespond(withStatus(HttpStatus.NOT_FOUND));
        server.expect(requestTo("https://api.test.invalid/profile/wow/character/example/equipment?namespace=profile-forever-us&locale=en_US"))
                .andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));
        var mvc = mvc(new ArmoryClient(KEYS, builder));
        mvc.perform(get("/api/v1/armory/some-realm/example")).andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/armory/forever/example")).andExpect(status().isBadGateway());
        server.verify();
    }

    @Test
    void reportsRejectedKeys() throws Exception {
        var builder = RestClient.builder();
        var server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://oauth.test.invalid/token")).andRespond(withStatus(HttpStatus.UNAUTHORIZED));
        mvc(new ArmoryClient(KEYS, builder)).perform(get("/api/v1/armory/forever/example"))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.error").value("Battle.net rejected the client keys."));
        server.verify();
    }

    /** A body that never ends. Reading it whole would hang or exhaust memory. */
    private static InputStreamResource endless() {
        return new InputStreamResource(new InputStream() {
            @Override public int read() { return 'x'; }
            @Override public int read(byte[] b, int off, int len) {
                java.util.Arrays.fill(b, off, off + len, (byte) 'x');
                return len;
            }
        });
    }

    @Test
    void abandonsAnOversizedEquipmentBodyWhileStreaming() throws Exception {
        for (var body : List.of(endless(), new ByteArrayResource(new byte[ArmoryClient.MAX_BODY + 1]))) {
            var builder = RestClient.builder();
            var server = MockRestServiceServer.bindTo(builder).build();
            server.expect(requestTo("https://oauth.test.invalid/token")).andRespond(withSuccess(TOKEN, MediaType.APPLICATION_JSON));
            server.expect(requestTo("https://api.test.invalid/profile/wow/character/example/equipment?namespace=profile-forever-us&locale=en_US"))
                    .andRespond(withSuccess().contentType(MediaType.APPLICATION_JSON).body(body));
            mvc(new ArmoryClient(KEYS, builder)).perform(get("/api/v1/armory/forever/example"))
                    .andExpect(status().isBadGateway())
                    .andExpect(jsonPath("$.error").value("The armory response was empty or too large."));
            server.verify();
        }
    }

    @Test
    void acceptsABodyExactlyAtTheLimitAsFarAsReading() {
        var builder = RestClient.builder();
        var server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://oauth.test.invalid/token")).andRespond(withSuccess(TOKEN, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.test.invalid/profile/wow/character/example/equipment?namespace=profile-forever-us&locale=en_US"))
                .andRespond(withSuccess().contentType(MediaType.APPLICATION_JSON)
                        .body(new ByteArrayResource(new byte[ArmoryClient.MAX_BODY])));
        assertEquals(ArmoryClient.MAX_BODY, new ArmoryClient(KEYS, builder).equipment("forever", "example").length());
        server.verify();
    }

    @Test
    void abandonsAnOversizedTokenBody() throws Exception {
        var builder = RestClient.builder();
        var server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://oauth.test.invalid/token"))
                .andRespond(withSuccess().contentType(MediaType.APPLICATION_JSON).body(endless()));
        mvc(new ArmoryClient(KEYS, builder)).perform(get("/api/v1/armory/forever/example"))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.error").value("Battle.net issued an unreadable token."));
        server.verify();
    }

    @Test
    void catalogueLookupsMatchPositions() {
        assertEquals(true, CATALOG.fits(0, 12640));
        assertEquals(false, CATALOG.fits(15, 12640));
        assertEquals(false, CATALOG.fits(17, 12640));
        assertEquals(true, CATALOG.known(1169));
        assertEquals(false, CATALOG.known(999999001));
    }
}
