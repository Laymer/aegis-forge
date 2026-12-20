package io.aegisforge.parse;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

/**
 * Resolves the same positional gear IDs as the character pane. Clients send IDs,
 * so a modified browser cannot supply arbitrary weapon damage or attack power.
 */
@Component
public final class GearCatalog {
    private static final List<String> SLOTS = List.of(
            "head", "neck", "shoulder", "back", "chest", "wrist", "hands", "waist", "legs",
            "feet", "ring", "ring", "trinket", "trinket", "main", "shield", "ranged");
    private static final String MARKER = "const CATALOG = ";

    public record Gear(int hp, int armor, int def, int ap, int bv, double hit, double crit,
                       double expertise, double weaponDps, double speed, int weaponId) {}

    private record Item(int id, String name, String group, Map<String, Double> stats) {}
    private final Map<String, Map<Integer, Item>> slots;

    public GearCatalog() {
        // The website and the API share the JSON literal. Never evaluate JavaScript.
        try (var stream = GearCatalog.class.getResourceAsStream("/catalog.js")) {
            if (stream == null) {
                throw new IllegalStateException("Missing catalog.js on the classpath.");
            }
            String source = new String(stream.readAllBytes(), StandardCharsets.UTF_8);
            int start = source.indexOf(MARKER);
            int end = source.lastIndexOf(';');
            if (start < 0 || end <= start + MARKER.length()) {
                throw new IllegalStateException("Missing equipment catalogue JSON.");
            }
            var mapper = JsonMapper.builder()
                    .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
                    .enable(DeserializationFeature.FAIL_ON_TRAILING_TOKENS)
                    .build();
            var catalog = mapper.readValue(source.substring(start + MARKER.length(), end),
                    new TypeReference<Map<String, List<Item>>>() {});
            var index = new HashMap<String, Map<Integer, Item>>();
            var allIds = new HashSet<Integer>();
            for (String slot : new HashSet<>(SLOTS)) {
                var byId = new HashMap<Integer, Item>();
                for (Item item : catalog.getOrDefault(slot, List.of())) {
                    if (item.id() <= 0 || !allIds.add(item.id()) || item.name() == null || item.stats() == null) {
                        throw new IllegalStateException("Invalid catalogue entry in " + slot);
                    }
                    if (slot.equals("main") && (item.stats().getOrDefault("speed", 0d) <= 0
                            || item.stats().getOrDefault("dps", 0d) <= 0)) {
                        throw new IllegalStateException("Missing main-hand weapon statistics.");
                    }
                    byId.put(item.id(), item);
                }
                if (byId.isEmpty()) {
                    throw new IllegalStateException("Missing catalogue slot " + slot);
                }
                index.put(slot, Map.copyOf(byId));
            }
            slots = Map.copyOf(index);
        } catch (IOException e) {
            throw new IllegalStateException("Could not read the equipment catalogue.", e);
        }
    }

    public Gear resolve(List<Integer> ids, int anticipation) {
        if (ids == null || ids.size() != SLOTS.size()) {
            throw new IllegalArgumentException("Select all 17 equipment slots.");
        }
        if (anticipation < 0 || anticipation > 5) {
            throw new IllegalArgumentException("Anticipation must be between 0 and 5.");
        }

        var equipped = new HashSet<Integer>();
        var groups = new HashSet<String>();
        var totals = new HashMap<String, Double>();
        int valor = 0, heroism = 0, imperial = 0;
        for (int n = 0; n < SLOTS.size(); n++) {
            String slot = SLOTS.get(n);
            Integer id = ids.get(n);
            Item item = id == null ? null : slots.get(slot).get(id);
            if (item == null) {
                throw new IllegalArgumentException("Invalid item for slot " + (n + 1) + ".");
            }
            if (!equipped.add(id) || (item.group() != null && !groups.add(item.group()))) {
                throw new IllegalArgumentException("Duplicate or incompatible equipment.");
            }
            if (item.name().endsWith(" of Valor")) valor++;
            if (item.name().endsWith(" of Heroism")) heroism++;
            if (item.name().startsWith("Imperial Plate")) imperial++;
            item.stats().forEach((stat, value) -> totals.merge(stat, value, Double::sum));
        }

        // Keep these passive set bonuses and Human Warrior bases in sync with model.js.
        int strength = 120 + totals.getOrDefault("str", 0d).intValue()
                + (valor >= 3 ? 15 : 0) + (heroism >= 6 ? 20 : 0) + (imperial >= 5 ? 20 : 0);
        int agility = 80 + totals.getOrDefault("agi", 0d).intValue();
        int stamina = 110 + totals.getOrDefault("sta", 0d).intValue();
        int hp = 1689 + 20 + (stamina - 20) * 15 + totals.getOrDefault("hp", 0d).intValue();
        int armor = 2 * agility + totals.getOrDefault("armor", 0d).intValue();
        int def = 300 + 4 * anticipation + totals.getOrDefault("def", 0d).intValue() + (imperial >= 2 ? 7 : 0);
        int ap = 160 + 2 * strength + totals.getOrDefault("ap", 0d).intValue();
        int bv = strength / 20 + totals.getOrDefault("bv", 0d).intValue();
        double hit = totals.getOrDefault("hit", 0d) + (imperial >= 3 ? 1 : 0);
        double crit = totals.getOrDefault("crit", 0d) + 1 + agility / 20d + (imperial >= 6 ? 1 : 0);
        // Ranged items contribute their passive stats, never their swing speed or DPS.
        Item main = slots.get("main").get(ids.get(SLOTS.indexOf("main")));
        return new Gear(hp, armor, def, ap, bv, round(hit), round(crit),
                round(totals.getOrDefault("exp", 0d)), round(main.stats().get("dps")),
                round(main.stats().get("speed")), main.id());
    }

    /** True when the catalogue lists {@code id} for the 0-based planner position, as used by the armory import. */
    public boolean fits(int position, int id) {
        return position >= 0 && position < SLOTS.size() && slots.get(SLOTS.get(position)).containsKey(id);
    }

    /** True when any slot lists {@code id}. */
    public boolean known(int id) {
        return slots.values().stream().anyMatch(items -> items.containsKey(id));
    }

    /** Catalogue IDs that fit one of the 17 positions, in ascending order. */
    public List<Integer> ids(int position) {
        if (position < 0 || position >= SLOTS.size()) {
            throw new IllegalArgumentException("Invalid slot " + (position + 1) + ".");
        }
        return slots.get(SLOTS.get(position)).keySet().stream().sorted().toList();
    }

    private static double round(double value) {
        return Math.round(value * 100) / 100d;
    }
}
