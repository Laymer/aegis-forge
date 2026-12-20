package io.aegisforge.parse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import tools.jackson.databind.JsonNode;

/**
 * Maps Warcraft Logs v2 GraphQL responses onto the "aegis-logs-1" shape that Parse Lab also
 * accepts as a paste-in. The table and playerDetails fields are untyped JSON in the schema,
 * so every read is defensive: a missing value becomes zero, never an exception.
 */
final class LogsMapper {
    static final String FORMAT = "aegis-logs-1";
    private static final int MAX_ABILITIES = 40;
    /** WoW inventory slot (0 head ... 17 ranged) to the planner's 17 positional slots. */
    private static final Map<Integer, Integer> SLOT = Map.ofEntries(Map.entry(0, 0), Map.entry(1, 1),
            Map.entry(2, 2), Map.entry(14, 3), Map.entry(4, 4), Map.entry(8, 5), Map.entry(9, 6),
            Map.entry(5, 7), Map.entry(6, 8), Map.entry(7, 9), Map.entry(10, 10), Map.entry(11, 11),
            Map.entry(12, 12), Map.entry(13, 13), Map.entry(15, 14), Map.entry(16, 15), Map.entry(17, 16));

    private LogsMapper() {}

    record LogReport(String format, String code, String title, String host, List<LogFight> fights,
            boolean truncated) {}
    record LogFight(int id, int encounterId, String encounter, boolean kill, int size, int difficulty,
            double seconds, String player, double damage, double dps, List<LogAbility> abilities,
            Avoidance avoidance, double rageGained, double rageFromMelee, List<Integer> gear) {}
    record LogAbility(String name, long id, int casts, int hits, int crits, double damage, double dps) {}
    /** Incoming melee swings against the player and how each was avoided or blocked. */
    record Avoidance(int swings, int miss, int dodge, int parry, int block) {}
    record Pull(int fight, int actor, String player) {}

    static String text(JsonNode node) {
        String s = node == null || node.isNull() || node.isMissingNode() ? "" : node.asString();
        return s.length() > 80 ? s.substring(0, 80) : s;
    }

    private static double round(double x) { return Math.round(x * 100.0) / 100.0; }

    /** Every kill paired with each Protection Warrior present, in fight order. */
    static List<Pull> pulls(JsonNode report) {
        var names = new HashMap<Integer, String>();
        for (JsonNode actor : report.path("masterData").path("actors")) {
            if ("Warrior".equals(text(actor.path("subType")))) names.put(actor.path("id").asInt(), text(actor.path("name")));
        }
        Set<Integer> protection = new HashSet<>();
        JsonNode details = report.path("playerDetails").path("data").path("playerDetails");
        for (JsonNode role : details) {
            for (JsonNode p : role) {
                boolean prot = text(p.path("icon")).equals("Warrior-Protection");
                for (JsonNode spec : p.path("specs")) prot |= text(spec.path("spec")).equals("Protection");
                if (prot && "Warrior".equals(text(p.path("type")))) protection.add(p.path("id").asInt());
            }
        }
        var pulls = new ArrayList<Pull>();
        for (JsonNode fight : report.path("fights")) {
            if (fight.path("encounterID").asInt() <= 0 || !fight.path("kill").asBoolean(false)) continue;
            for (JsonNode id : fight.path("friendlyPlayers")) {
                int actor = id.asInt();
                if (protection.contains(actor) && names.containsKey(actor)) {
                    pulls.add(new Pull(fight.path("id").asInt(), actor, names.get(actor)));
                }
            }
        }
        return pulls;
    }

    private static JsonNode entries(JsonNode table, String... keys) {
        JsonNode data = table.path("data");
        for (String key : keys) if (data.path(key).isArray()) return data.path(key);
        return data.path("entries");
    }

    private static int count(JsonNode details, String... types) {
        int n = 0;
        for (JsonNode d : details) for (String t : types) if (t.equalsIgnoreCase(text(d.path("type")))) n += d.path("count").asInt();
        return n;
    }

    private static boolean melee(JsonNode entry) {
        return entry.path("guid").asLong() == 1 || "Melee".equals(text(entry.path("name")));
    }

    static LogFight fight(JsonNode report, Pull pull, JsonNode tables) {
        JsonNode info = null;
        for (JsonNode f : report.path("fights")) if (f.path("id").asInt() == pull.fight()) info = f;
        if (info == null) throw new WarcraftLogs.Failure(502, "Warcraft Logs returned an unknown fight.");
        double seconds = Math.max(0.001, (info.path("endTime").asDouble() - info.path("startTime").asDouble()) / 1000);

        var casts = new HashMap<Long, Integer>();
        for (JsonNode e : entries(tables.path("casts"))) casts.merge(e.path("guid").asLong(), e.path("total").asInt(), Integer::sum);
        var abilities = new ArrayList<LogAbility>();
        double damage = 0;
        for (JsonNode e : entries(tables.path("damage"))) {
            double total = e.path("total").asDouble();
            damage += total;
            if (abilities.size() >= MAX_ABILITIES) continue;
            long guid = e.path("guid").asLong();
            int hits = e.path("hitCount").asInt(), misses = e.path("missCount").asInt();
            int used = casts.getOrDefault(guid, e.path("uses").asInt(hits + misses));
            abilities.add(new LogAbility(text(e.path("name")), guid, used, hits, e.path("critHitCount").asInt(),
                    round(total), round(total / seconds)));
        }

        // Sums every melee entry, in case the table splits melee by attacker.
        int swings = 0, miss = 0, dodge = 0, parry = 0, block = 0;
        for (JsonNode e : entries(tables.path("taken"))) {
            if (!melee(e)) continue;
            swings += e.path("hitCount").asInt() + e.path("missCount").asInt();
            miss += count(e.path("missdetails"), "Miss");
            dodge += count(e.path("missdetails"), "Dodge");
            parry += count(e.path("missdetails"), "Parry");
            block += count(e.path("hitdetails"), "Block", "Blocked");
        }
        var avoidance = new Avoidance(swings, miss, dodge, parry, block);

        double rage = 0, fromMelee = 0;
        for (JsonNode e : entries(tables.path("rage"), "gains")) {
            double gained = e.path("total").asDouble();
            rage += gained;
            if (melee(e)) fromMelee += gained;
        }

        Integer[] gear = new Integer[17];
        java.util.Arrays.fill(gear, 0);
        for (JsonNode g : tables.path("summary").path("data").path("gear")) {
            Integer slot = SLOT.get(g.path("slot").asInt(-1));
            if (slot != null && g.path("id").asInt() > 0) gear[slot] = g.path("id").asInt();
        }
        return new LogFight(pull.fight(), info.path("encounterID").asInt(), text(info.path("name")),
                info.path("kill").asBoolean(false), info.path("size").asInt(), info.path("difficulty").asInt(),
                round(seconds), pull.player(), round(damage), round(damage / seconds), List.copyOf(abilities),
                avoidance, round(rage), round(fromMelee), List.of(gear));
    }
}
