package io.aegisforge.parse;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.exc.UnrecognizedPropertyException;
import tools.jackson.databind.json.JsonMapper;

class UpgradePlannerTest {
    private static final GearCatalog CATALOG = new GearCatalog();
    private static final List<Integer> FAST = List.of(12640,287024,273950,287044,13067,16735,
            16737,16736,14554,287033,2246,284282,2802,833,279259,1169,2100);
    private static final List<Integer> BIS = List.of(12640,15411,273950,13340,226862,12936,
            226861,13142,13498,287033,272408,19325,272437,13965,14555,1169,18323);

    private static UpgradePlanner.Request request(List<Integer> ids, int seconds, int iterations) {
        return new UpgradePlanner.Request(ids, 5, seconds, 95, 600, 8, 900, 12, 45, 80, iterations, 6060);
    }

    @Test void reportsEveryLegalSwapAgainstTheSameSeeds() {
        long start = System.nanoTime();
        var r = UpgradePlanner.plan(request(FAST, 150, 100), CATALOG);
        System.out.printf("Upgrades: %d swaps, %d simulations, %d ms%n", r.swaps().size(), r.simulated(),
                (System.nanoTime() - start) / 1_000_000);
        assertEquals("shield-1", r.model());
        assertEquals(CATALOG.resolve(FAST, 5).hp(), r.base().hp());
        int legal = 0;
        for (int n = 0; n < 17; n++) {
            for (int id : CATALOG.ids(n)) {
                if (id == FAST.get(n)) continue;
                var ids = new ArrayList<>(FAST);
                ids.set(n, id);
                try { CATALOG.resolve(ids, 5); legal++; } catch (IllegalArgumentException e) { /* conflict */ }
            }
        }
        assertEquals(legal, r.swaps().size());
        assertTrue(r.simulated() <= legal + 1);
        // Same seed and same base trials as /simulate at the same trial count.
        var full = Simulator.compare(new Simulator.Scenario(FAST, FAST, 5, 150, 95, 600, 8, 900, 12, 45, 80,
                100, 6060, 0, null, null), CATALOG);
        assertEquals(full.current().median(), r.base().dps());
        assertEquals(full.current().meanTps(), r.base().tps());
        // The planner's delta for one swap matches a direct comparison.
        var swap = r.swaps().stream().filter(s -> s.slot() == 0 && s.id() == 22411).findFirst().orElseThrow();
        var ids = new ArrayList<>(FAST);
        ids.set(0, 22411);
        var direct = Simulator.compare(new Simulator.Scenario(ids, FAST, 5, 150, 95, 600, 8, 900, 12, 45, 80,
                100, 6060, 0, null, null), CATALOG);
        assertEquals(direct.current().gear().hp() - direct.comparison().gear().hp(), swap.hp());
        assertEquals(Math.round((direct.current().median() - direct.comparison().median()) * 100) / 100d, swap.dps());
        assertEquals(23 * 15, swap.hp());
        // Conflicting items never appear: the second ring cannot repeat the first.
        assertTrue(r.swaps().stream().noneMatch(s -> s.slot() == 11 && s.id() == FAST.get(10)));
        assertEquals(r, UpgradePlanner.plan(request(FAST, 150, 100), CATALOG));
    }

    @Test void identicalGearGivesZeroChange() {
        var r = UpgradePlanner.plan(request(BIS, 60, 100), CATALOG);
        // Swapping the two rings' positions is not a single-slot swap, but any swap that derives
        // the same Gear must report no change at all.
        var base = CATALOG.resolve(BIS, 5);
        for (var s : r.swaps()) {
            var ids = new ArrayList<>(BIS);
            ids.set(s.slot(), s.id());
            if (CATALOG.resolve(ids, 5).equals(base)) {
                assertEquals(0, s.dps());
                assertEquals(0, s.tps());
                assertEquals(0, s.hp());
            }
        }
    }

    @Test void rejectsInvalidInputBeforeSimulating() {
        assertThrows(IllegalArgumentException.class, () -> UpgradePlanner.plan(null, CATALOG));
        assertThrows(IllegalArgumentException.class, () -> UpgradePlanner.plan(request(FAST, 150, 99), CATALOG));
        assertThrows(IllegalArgumentException.class, () -> UpgradePlanner.plan(request(FAST, 150, 501), CATALOG));
        assertThrows(IllegalArgumentException.class, () -> UpgradePlanner.plan(request(FAST, 20, 100), CATALOG));
        assertThrows(IllegalArgumentException.class, () -> UpgradePlanner.plan(request(FAST.subList(1, 17), 150, 100), CATALOG));
        var bad = new ArrayList<>(FAST);
        bad.set(0, 1169);
        assertThrows(IllegalArgumentException.class, () -> UpgradePlanner.plan(request(bad, 150, 100), CATALOG));
        // Total work is bounded: long fights at the trial ceiling are refused up front.
        var error = assertThrows(IllegalArgumentException.class,
                () -> UpgradePlanner.plan(request(FAST, 600, 500), CATALOG));
        assertTrue(error.getMessage().startsWith("This request needs"));
    }

    @Test void requestRejectsUnknownProperties() {
        // Mirrors spring.jackson.deserialization.fail-on-unknown-properties=true in ParseApplication.
        var mapper = JsonMapper.builder().enable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();
        String ok = "{\"ids\":" + FAST + ",\"anticipation\":5,\"seconds\":150,\"uptime\":95,\"bonusAp\":600,"
                + "\"bonusCrit\":8,\"armor\":900,\"ragePerSecond\":12,\"queueAt\":45,\"reactionMs\":80,"
                + "\"iterations\":200,\"seed\":6060";
        assertEquals(FAST, mapper.readValue(ok + "}", UpgradePlanner.Request.class).ids());
        assertThrows(UnrecognizedPropertyException.class,
                () -> mapper.readValue(ok + ",\"prices\":{}}", UpgradePlanner.Request.class));
    }
}
