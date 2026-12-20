package io.aegisforge.parse;

import io.aegisforge.parse.GearCatalog.Gear;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.SplittableRandom;

/**
 * Deterministic, single-target approximation for a level 60 shield Warrior facing a
 * level 63 enemy. The score is a local sample percentile, never an official parse.
 * Timing is in milliseconds. Chances in the request and in gear are percentage points.
 */
public final class Simulator {
    private Simulator() {}

    public record Scenario(List<Integer> ids, List<Integer> compareIds, int anticipation,
            int seconds, int uptime, int bonusAp, double bonusCrit, int armor,
            double ragePerSecond, int queueAt, int reactionMs, int iterations, long seed,
            double targetDps, Double observedDps, List<Double> cohort) {
        void validate() {
            check("Fight length", seconds, 30, 600);
            check("Melee uptime", uptime, 10, 100);
            check("Bonus attack power", bonusAp, 0, 3000);
            check("Bonus critical chance", bonusCrit, 0, 50);
            check("Remaining target armor", armor, 0, 10000);
            check("Incoming rage per second", ragePerSecond, 0, 40);
            check("Heroic Strike threshold", queueAt, 15, 101);
            check("Delay", reactionMs, 0, 600);
            check("Trials per set", iterations, 100, 5000);
            check("Seed", seed, 0, 2147483647);
            check("Target DPS", targetDps, 0, 100000);
            if (observedDps != null) check("Observed DPS", observedDps, 0, 100000);
            if (cohort != null && !cohort.isEmpty()) {
                check("Comparison kills", cohort.size(), 10, 5000);
                for (Double dps : cohort) {
                    if (dps == null) throw new IllegalArgumentException("A comparison value is missing.");
                    check("Comparison DPS", dps, 0, 100000);
                }
            }
        }
        private void check(String key, double x, int min, int max) {
            if (!Double.isFinite(x) || x < min || x > max) {
                throw new IllegalArgumentException(key + " must be between " + min + " and " + max + ".");
            }
        }
    }

    public record Ability(String name, double attempts, double landed, double dps) {}
    public record Summary(Gear gear, double median, double p10, double p90, double mean,
            double meanTps, Double targetPercent, double passiveBossCrit,
            List<Ability> abilities) {}
    public record Histogram(double start, double width, int[] current, int[] comparison) {}
    public record Result(Summary current, Summary comparison, Histogram histogram,
            double localPercentile, Double observedPercentile, String reference, int sampleSize,
            double referenceMedian, double referenceP95) {}

    static Result compare(Scenario s, GearCatalog catalog) {
        s.validate();
        Gear a = catalog.resolve(s.ids(), s.anticipation());
        Gear b = catalog.resolve(s.compareIds(), s.anticipation());
        // Common seeds make identical loadouts agree exactly, and reduce noise in comparisons.
        Trials first = new Trials(s, a);
        Trials second = a.equals(b) ? first : new Trials(s, b);
        double median = quantile(first.values, .50);
        boolean imported = s.cohort() != null && !s.cohort().isEmpty();
        double[] reference = imported
                ? s.cohort().stream().mapToDouble(Double::doubleValue).sorted().toArray()
                : second.values;
        return new Result(first.summary(), second.summary(), bins(first.values, second.values),
                percentile(reference, median),
                s.observedDps() == null ? null : percentile(reference, s.observedDps()),
                imported ? "imported" : "simulated", reference.length,
                round(quantile(reference, .50)), round(quantile(reference, .95)));
    }

    /** Seeded trials for one loadout, identical to either side of compare(). Validate first. */
    static Summary summarize(Scenario s, Gear gear) {
        return new Trials(s, gear).summary();
    }

    // Midrank counts ties as half a win. The sample is local and can be biased.
    static double percentile(double[] data, double score) {
        int twice = 0;
        for (double value : data) twice += score > value ? 2 : score == value ? 1 : 0;
        return round(50.0 * twice / data.length);
    }

    static double quantile(double[] sorted, double p) {
        double index = (sorted.length - 1) * p;
        int left = (int) index, right = (int) Math.ceil(index);
        return sorted[left] + (sorted[right] - sorted[left]) * (index - left);
    }

    private static double round(double x) { return Math.round(x * 100.0) / 100.0; }
    private static Histogram bins(double[] a, double[] b) {
        double low = Math.floor(Math.min(a[0], b[0]));
        double high = Math.max(a[a.length - 1], b[b.length - 1]);
        double step = Math.max(1, Math.ceil((high - low) / 30));
        int count = Math.max(1, (int) Math.ceil((high - low) / step));
        var bins = new Histogram(low, step, new int[count], new int[count]);
        for (double x : a) bins.current()[Math.min(count - 1, (int)((x - low) / step))]++;
        for (double x : b) bins.comparison()[Math.min(count - 1, (int)((x - low) / step))]++;
        return bins;
    }

    private enum Skill {
        SWING("Melee"), SLAM("Shield Slam"), REVENGE("Revenge"),
        HEROIC("Heroic Strike"), SUNDER("Sunder Armor"), FROST("Iceblade frost");
        final String label;
        Skill(String label) { this.label = label; }
    }

    private static final class Trials {
        final Gear gear;
        final Scenario s;
        final double[] values;
        final double[] damage = new double[Skill.values().length];
        final int[] attempts = new int[damage.length], landed = new int[damage.length];
        final int swingMs, pauseStart, pauseEnd;
        final double ap, avoidance, crit, damageFactor, swingDamage, defensiveBonus;
        double totalThreat, currentDamage;
        int meetsTarget;

        Trials(Scenario s, Gear gear) {
            this.s = s;
            this.gear = gear;
            swingMs = (int) Math.round(1000 * gear.speed());
            // Model one centered disconnect. Time lost still counts in kill duration.
            pauseStart = s.seconds() * s.uptime() * 5;
            pauseEnd = 1000 * s.seconds() - pauseStart;
            ap = gear.ap() + s.bonusAp();
            avoidance = Math.max(0, 8 - gear.hit()) + Math.max(0, 6.5 - gear.expertise())
                    + Math.max(0, 14 - gear.expertise());
            crit = Math.max(0, gear.crit() + s.bonusCrit() - 4.8);
            // 10% Defensive Stance penalty and 5/5 Bastion. Raid armor is post-debuff.
            damageFactor = .90 * 1.10 * Math.max(.25, 5500.0 / (5500 + s.armor()));
            swingDamage = (gear.weaponDps() + ap / 14) * gear.speed();
            defensiveBonus = (gear.def() - 315) * .04;
            values = new double[s.iterations()];
            var sequence = new SplittableRandom(s.seed());
            for (int i = 0; i < values.length; i++) {
                currentDamage = 0;
                run(sequence.split());
                values[i] = currentDamage / s.seconds();
                if (values[i] >= s.targetDps()) meetsTarget++;
            }
            Arrays.sort(values);
        }

        // Returns -1 on an avoided attack, 0 for a normal hit and 1 for a crit.
        private int attack(Skill skill, double raw, SplittableRandom rng) {
            int k = skill.ordinal();
            attempts[k]++;
            double roll = rng.nextDouble(100);
            if (roll < avoidance) return -1;
            landed[k]++;
            boolean white = skill == Skill.SWING;
            boolean glance = white && roll < avoidance + 40;
            boolean critical = skill != Skill.SUNDER && !glance
                    && (white ? roll < avoidance + 40 + crit : rng.nextDouble(100) < crit);
            double multiplier = glance ? rng.nextDouble(.55, .75) : critical ? 2 : 1;
            double dealt = raw * damageFactor * multiplier;
            damage[k] += dealt;
            currentDamage += dealt;
            // Flat threat is applied once per landed ability, including on crits.
            double threat = switch (skill) {
                case SLAM -> dealt + 254;
                case HEROIC -> dealt + 145;
                case REVENGE -> dealt * 2.25;
                case SUNDER -> Math.floor(206 + .05 * ap);
                default -> dealt;
            };
            if (gear.weaponId() == 13952 && (white || skill == Skill.HEROIC)) {
                int frost = Skill.FROST.ordinal();
                attempts[frost]++;
                landed[frost]++;
                currentDamage += 41;
                damage[frost] += 41;
                threat += 41;
            }
            totalThreat += threat * 1.8 * 1.2;
            return critical ? 1 : 0;
        }

        private void run(SplittableRandom rng) {
            double rage = 40;
            int swing = 0, gcd = 0, slam = 0, revenge = 0, window = 0, incoming = 1000;
            int shieldBlock = 0, charges = 0, expires = 0;
            int end = s.seconds() * 1000, last = 0;
            var defense = rng.split();
            // The next event is a swing, a GCD decision, a defensive cast or an incoming attack.
            for (int t = 0; t < end;) {
                if (Thread.currentThread().isInterrupted()) throw new IllegalStateException("Simulation interrupted");
                if (t >= pauseStart && t < pauseEnd) {
                    rage = Math.min(100, rage + (pauseStart - last) * s.ragePerSecond() / 1000);
                    t = pauseEnd;
                    swing = Math.max(t, swing);
                    gcd = Math.max(t, gcd);
                    incoming = Math.max(t, incoming);
                    shieldBlock = Math.max(t, shieldBlock);
                    last = t;
                }
                rage = Math.min(100, rage + (t - last) * s.ragePerSecond() / 1000);
                last = t;
                if (shieldBlock <= t) {
                    if (rage >= 10) {
                        rage -= 10;
                        shieldBlock = t + 5000;
                        expires = t + 7000;
                        charges = 2;
                    } else shieldBlock = t + 250;
                }
                if (incoming <= t) {
                    // This is a Revenge trigger model, not an incoming damage or healing simulation.
                    double roll = defense.nextDouble(100);
                    double evade = 15 + 2 * defensiveBonus;
                    double block = 10 + defensiveBonus + (t < expires && charges > 0 ? 75 : 0);
                    if (roll < evade + block) {
                        if (roll >= evade && charges > 0) charges--;
                        window = t + 5000;
                        rage = Math.min(100, rage + 5);
                        totalThreat += 25;
                    }
                    incoming = t + 2000;
                }
                if (gcd <= t) {
                    // Rank IV Slam, V Revenge, V Sunder. Reserve rage for a nearly ready Slam.
                    int gcdMs = 1500 + s.reactionMs();
                    if (t >= slam && rage >= 17) {
                        rage -= 17;
                        attack(Skill.SLAM, rng.nextDouble(640, 670) + 2 * gear.bv(), rng);
                        slam = t + 6000;
                    } else if (t >= revenge && t < window && rage >= 2) {
                        rage -= 2;
                        attack(Skill.REVENGE, (rng.nextDouble(109.07, 132.93) + .25 * ap) * 1.6, rng);
                        window = 0;
                        revenge = t + 5000;
                    } else if (rage >= 12 && (slam - t >= gcdMs || rage >= 29)) {
                        rage -= 12;
                        attack(Skill.SUNDER, 0, rng);
                    } else gcdMs = 150;
                    gcd = t + gcdMs;
                }
                if (swing <= t) {
                    if (rage >= s.queueAt()) {
                        rage -= 12;
                        attack(Skill.HEROIC, swingDamage + 138, rng);
                    } else {
                        int outcome = attack(Skill.SWING, swingDamage, rng);
                        if (outcome >= 0) rage = Math.min(100, rage + 3.46 * gear.speed() * (1 + outcome));
                    }
                    swing = t + swingMs;
                }
                t = Math.min(Math.min(swing, gcd), Math.min(shieldBlock, incoming));
            }
        }

        Summary summary() {
            var abilities = new ArrayList<Ability>();
            double n = s.iterations();
            for (Skill skill : Skill.values()) {
                int i = skill.ordinal();
                if (attempts[i] > 0) abilities.add(new Ability(skill.label, round(attempts[i] / n),
                        round(landed[i] / n), round(damage[i] / (s.seconds() * n))));
            }
            return new Summary(gear, round(quantile(values, .50)), round(quantile(values, .10)),
                    round(quantile(values, .90)), round(Arrays.stream(values).average().orElseThrow()),
                    round(totalThreat / (n * s.seconds())), s.targetDps() > 0 ? round(meetsTarget * 100 / n) : null,
                    round(Math.max(0, (440 - gear.def()) * .04)), List.copyOf(abilities));
        }
    }
}
