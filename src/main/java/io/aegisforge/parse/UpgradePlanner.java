package io.aegisforge.parse;

import io.aegisforge.parse.GearCatalog.Gear;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;

/**
 * Simulates every legal single-slot swap from one loadout on the shared seed, at a reduced
 * trial count, and reports each swap's change against the unchanged loadout. Reuses the
 * shield-1 trials without altering them. The browser applies prices and ranks the result.
 */
public final class UpgradePlanner {
    private UpgradePlanner() {}

    static final int MIN_TRIALS = 100, MAX_TRIALS = 500;
    /** Upper bound on distinct loadouts × trials × fight seconds for one request. */
    static final long MAX_WORK = 12_000_000L;

    public record Request(List<Integer> ids, int anticipation, int seconds, int uptime, int bonusAp,
            double bonusCrit, int armor, double ragePerSecond, int queueAt, int reactionMs,
            int iterations, long seed) {}
    public record Totals(double dps, double tps, int hp, double passiveBossCrit) {}
    /** Differences against the base loadout. slot is the 0-based position in the 17 slots. */
    public record Swap(int slot, int id, double dps, double tps, int hp, double passiveBossCrit) {}
    public record Result(String model, int iterations, long seed, int simulated, Totals base,
            List<Swap> swaps) {}

    static Result plan(Request r, GearCatalog catalog) {
        if (r == null) throw new IllegalArgumentException("Send a loadout and scenario.");
        if (r.iterations() < MIN_TRIALS || r.iterations() > MAX_TRIALS) {
            throw new IllegalArgumentException("Trials per swap must be between " + MIN_TRIALS
                    + " and " + MAX_TRIALS + ".");
        }
        var scenario = new Simulator.Scenario(r.ids(), r.ids(), r.anticipation(), r.seconds(),
                r.uptime(), r.bonusAp(), r.bonusCrit(), r.armor(), r.ragePerSecond(), r.queueAt(),
                r.reactionMs(), r.iterations(), r.seed(), 0, null, null);
        scenario.validate();
        Gear base = catalog.resolve(r.ids(), r.anticipation());

        // Enumerate legal swaps first. Resolving gear is cheap; trials are not.
        var swaps = new ArrayList<int[]>();
        var gears = new ArrayList<Gear>();
        var distinct = new HashSet<Gear>();
        distinct.add(base);
        for (int n = 0; n < r.ids().size(); n++) {
            for (int id : catalog.ids(n)) {
                if (id == r.ids().get(n)) continue;
                var ids = new ArrayList<>(r.ids());
                ids.set(n, id);
                Gear gear;
                try {
                    gear = catalog.resolve(ids, r.anticipation());
                } catch (IllegalArgumentException conflict) {
                    continue; // Duplicate, unique or grouped item: not a legal swap.
                }
                swaps.add(new int[] {n, id});
                gears.add(gear);
                distinct.add(gear);
            }
        }
        long work = (long) distinct.size() * r.iterations() * r.seconds();
        if (work > MAX_WORK) {
            throw new IllegalArgumentException("This request needs " + distinct.size()
                    + " simulations. Lower trials per swap or fight length.");
        }

        // Identical derived gear gives identical seeded trials, so each distinct Gear runs once.
        var cache = new HashMap<Gear, Simulator.Summary>();
        Simulator.Summary reference = cache.computeIfAbsent(base, g -> Simulator.summarize(scenario, g));
        var result = new ArrayList<Swap>(swaps.size());
        for (int i = 0; i < swaps.size(); i++) {
            var summary = cache.computeIfAbsent(gears.get(i), g -> Simulator.summarize(scenario, g));
            result.add(new Swap(swaps.get(i)[0], swaps.get(i)[1],
                    round(summary.median() - reference.median()),
                    round(summary.meanTps() - reference.meanTps()),
                    summary.gear().hp() - reference.gear().hp(),
                    round(summary.passiveBossCrit() - reference.passiveBossCrit())));
        }
        return new Result("shield-1", r.iterations(), r.seed(), cache.size(),
                new Totals(reference.median(), reference.meanTps(), reference.gear().hp(),
                        reference.passiveBossCrit()), List.copyOf(result));
    }

    private static double round(double x) { return Math.round(x * 100.0) / 100.0; }
}
