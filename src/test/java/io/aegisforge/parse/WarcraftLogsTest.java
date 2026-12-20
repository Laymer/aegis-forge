package io.aegisforge.parse;

import static org.junit.jupiter.api.Assertions.*;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

/** Uses only the synthetic recorded responses in src/test/resources/wcl. No network. */
class WarcraftLogsTest {
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final String CODE = "SynthCode0000001";

    private static JsonNode fixture(String name) {
        try (var in = WarcraftLogsTest.class.getResourceAsStream("/wcl/" + name)) {
            return JSON.readTree(in);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private record Call(String query, Map<String, Object> variables) {}

    private static WarcraftLogs recorded(List<Call> calls) {
        return new WarcraftLogs("www.warcraftlogs.com", (query, variables) -> {
            calls.add(new Call(query, variables));
            return fixture(query == WarcraftLogs.REPORT_QUERY ? "synthetic-report.json" : "synthetic-fight.json");
        });
    }

    @Test void rejectsMalformedCodesBeforeAnyRequest() {
        var calls = new ArrayList<Call>();
        var logs = recorded(calls);
        for (String bad : new String[] {null, "", "short", "SynthCode00000012", "SynthCode000000/", "../../oauth/token"}) {
            assertThrows(IllegalArgumentException.class, () -> logs.report(bad), String.valueOf(bad));
        }
        assertTrue(calls.isEmpty());
    }

    @Test void answers503WithoutKeys() {
        var logs = new WarcraftLogs("", "", "www.warcraftlogs.com");
        assertFalse(logs.configured());
        var error = assertThrows(WarcraftLogs.Failure.class, () -> logs.report(CODE));
        assertEquals(503, error.status);
        assertTrue(error.getMessage().contains("WCL_CLIENT_ID"));
    }

    @Test void mapsOnlyProtectionWarriorKills() {
        var calls = new ArrayList<Call>();
        var report = recorded(calls).report(CODE);
        assertEquals(LogsMapper.FORMAT, report.format());
        assertEquals("Synthetic Barrow Deeps", report.title());
        assertFalse(report.truncated());
        // Trash (encounter 0), the wipe and the Fury Warrior are skipped.
        assertEquals(1, report.fights().size());
        assertEquals(2, calls.size());
        assertEquals(Map.of("code", CODE, "fights", List.of(2), "actor", 5), calls.get(1).variables());

        var fight = report.fights().getFirst();
        assertEquals("Chillhowl", fight.encounter());
        assertEquals("Placeholdertank", fight.player());
        assertEquals(9001, fight.encounterId());
        assertEquals(150, fight.seconds());
        assertEquals(37500, fight.damage());
        assertEquals(250, fight.dps());
        var slam = fight.abilities().getFirst();
        assertEquals(new LogsMapper.LogAbility("Shield Slam", 23925, 25, 20, 4, 15000, 100), slam);
        // No Casts entry: fall back to hits plus misses.
        assertEquals(60, fight.abilities().get(2).casts());
        assertEquals(new LogsMapper.Avoidance(75, 4, 6, 5, 20), fight.avoidance());
        assertEquals(1800, fight.rageGained());
        assertEquals(600, fight.rageFromMelee());
        assertEquals(17, fight.gear().size());
        assertEquals(12640, fight.gear().get(0));
        assertEquals(2246, fight.gear().get(10));
        assertEquals(279259, fight.gear().get(14));
        assertEquals(1169, fight.gear().get(15));
        assertEquals(0, fight.gear().get(1));
    }

    @Test void mapsMissingReportTo404() {
        var logs = new WarcraftLogs("www.warcraftlogs.com", (q, v) -> fixture("synthetic-missing.json"));
        assertEquals(404, assertThrows(WarcraftLogs.Failure.class, () -> logs.report(CODE)).status);
    }

    @Test void toleratesEmptyTables() {
        var logs = new WarcraftLogs("www.warcraftlogs.com", (q, v) -> q == WarcraftLogs.REPORT_QUERY
                ? fixture("synthetic-report.json") : JSON.readTree("{\"data\":{\"reportData\":{\"report\":{}}}}"));
        var fight = logs.report(CODE).fights().getFirst();
        assertEquals(0, fight.dps());
        assertTrue(fight.abilities().isEmpty());
        assertEquals(new LogsMapper.Avoidance(0, 0, 0, 0, 0), fight.avoidance());
    }

    @Test void ignoresUnexpectedHosts() {
        var logs = new WarcraftLogs("", "", "evil.example.com");
        assertEquals("www.warcraftlogs.com", logs.host());
        assertTrue(WarcraftLogs.REPORT_QUERY.contains("killType: Kills"));
    }

    @Test void sumsMeleeSplitByAttacker() {
        JsonNode tables = fixture("synthetic-fight.json");
        var taken = (ArrayNode) tables.path("data").path("reportData").path("report").path("taken").path("data").path("entries");
        taken.add(taken.get(0).deepCopy());
        var logs = new WarcraftLogs("www.warcraftlogs.com", (q, v) -> q == WarcraftLogs.REPORT_QUERY
                ? fixture("synthetic-report.json") : tables);
        assertEquals(new LogsMapper.Avoidance(150, 8, 12, 10, 40), logs.report(CODE).fights().getFirst().avoidance());
    }

    @Test void stopsAtTheTimeBudgetAndSaysSo() {
        JsonNode report = fixture("synthetic-report.json");
        var fights = (ArrayNode) report.path("data").path("reportData").path("report").path("fights");
        var again = (ObjectNode) fights.get(1).deepCopy();
        again.put("id", 4);
        fights.add(again);
        var calls = new ArrayList<Call>();
        var logs = new WarcraftLogs("www.warcraftlogs.com", (q, v) -> {
            calls.add(new Call(q, v));
            return q == WarcraftLogs.REPORT_QUERY ? report : fixture("synthetic-fight.json");
        }, Duration.ZERO);
        var result = logs.report(CODE);
        // The first pull always loads. The second would start past the budget.
        assertEquals(1, result.fights().size());
        assertTrue(result.truncated());
        assertEquals(2, calls.size());
    }

    @Test void upstreamErrorsAreReadable() {
        var logs = new WarcraftLogs("www.warcraftlogs.com",
                (q, v) -> JSON.readTree("{\"errors\":[{\"message\":\"You do not have permission to view this report.\"}]}"));
        assertEquals(403, assertThrows(WarcraftLogs.Failure.class, () -> logs.report(CODE)).status);
    }
}
