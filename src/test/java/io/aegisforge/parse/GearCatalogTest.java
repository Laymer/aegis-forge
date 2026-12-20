package io.aegisforge.parse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.junit.jupiter.api.Test;

class GearCatalogTest {
    private static final GearCatalog CATALOG = new GearCatalog();
    private static final List<Integer> FAST = List.of(12640, 287024, 273950, 287044, 13067, 16735,
            16737, 16736, 14554, 287033, 2246, 284282, 2802, 833, 279259, 1169, 2100);
    private static final List<Integer> BIS = List.of(12640, 15411, 273950, 13340, 226862, 12936,
            226861, 13142, 13498, 287033, 272408, 19325, 272437, 13965, 14555, 1169, 18323);

    @Test
    void matchesBrowserStatsForAllFourPresets() {
        // Expected values from the original stats(ids, 5) in model.js.
        assertEquals(new GearCatalog.Gear(5489, 5909, 344, 756, 44, 3, 11.1, 2.9, 47.29, 2.4, 279259),
                CATALOG.resolve(FAST, 5));
        assertEquals(new GearCatalog.Gear(4769, 5960, 327, 718, 42, 8, 14.1, 5, 45.38, 1.3, 14555),
                CATALOG.resolve(BIS, 5));
        var survival = List.of(226869, 275736, 273950, 272415, 226872, 226865, 226870, 226866, 226868,
                226871, 272409, 11669, 272440, 18466, 279259, 12602, 280020);
        assertEquals(new GearCatalog.Gear(6884, 6432, 412, 704, 104, 4.5, 6, 0.9, 47.29, 2.4, 279259),
                CATALOG.resolve(survival, 5));
        var observed = List.of(22411, 275736, 226867, 272415, 226862, 226865, 226870, 226866, 13498,
                226871, 19325, 272408, 272437, 18466, 13952, 19321, 18323);
        assertEquals(new GearCatalog.Gear(6284, 6479, 348, 692, 108, 8.5, 8.25, 2.1, 20.33, 2, 13952),
                CATALOG.resolve(observed, 5));
    }

    @Test
    void countsImperialPlateBonusesOnceAndHandlesZeroAnticipation() {
        var imperial = List.of(12427, 287024, 12428, 287044, 12422, 12425, 250589, 12424, 12429,
                12426, 2246, 284282, 2802, 833, 279259, 1169, 2100);
        assertEquals(new GearCatalog.Gear(5624, 5308, 312, 750, 44, 2, 8.05, 1, 47.29, 2.4, 279259),
                CATALOG.resolve(imperial, 0));
    }

    @Test
    void allowsSwitchingTheOrderOfDistinctPairs() {
        var reordered = new ArrayList<>(FAST);
        Collections.swap(reordered, 10, 11);
        Collections.swap(reordered, 12, 13);
        assertEquals(CATALOG.resolve(FAST, 3), CATALOG.resolve(reordered, 3));
    }

    @Test
    void rejectsMalformedLoadoutsAndIncorrectSlots() {
        assertThrows(IllegalArgumentException.class, () -> CATALOG.resolve(null, 5));
        assertThrows(IllegalArgumentException.class, () -> CATALOG.resolve(FAST.subList(1, 17), 5));
        assertThrows(IllegalArgumentException.class, () -> CATALOG.resolve(FAST, -1));
        assertThrows(IllegalArgumentException.class, () -> CATALOG.resolve(FAST, 6));
        rejectSwap(FAST, 0, null);
        rejectSwap(FAST, 1, -999);
        rejectSwap(FAST, 15, 14555); // sword instead of a shield
    }

    @Test
    void rejectsDuplicateItemsAndExclusiveGroups() {
        rejectSwap(FAST, 11, 2246);
        rejectSwap(BIS, 13, 272437);
        rejectSwap(FAST, 8, 273944); // Artisan's Tier
        rejectSwap(BIS, 4, 15413);  // In Dreams
        rejectSwap(BIS, 13, 272440); // Undermine trinkets
    }

    private static void rejectSwap(List<Integer> gear, int index, Integer id) {
        var invalid = new ArrayList<>(gear);
        invalid.set(index, id);
        assertThrows(IllegalArgumentException.class, () -> CATALOG.resolve(invalid, 5));
    }
}
