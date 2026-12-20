package io.aegisforge.parse;

import static org.junit.jupiter.api.Assertions.*;

import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class SimulatorTest {
    private static final GearCatalog CATALOG = new GearCatalog();
    private static final List<Integer> FAST = List.of(12640,287024,273950,287044,13067,16735,
            16737,16736,14554,287033,2246,284282,2802,833,279259,1169,2100);
    private static final List<Double> SAMPLE = List.of(200d,220d,235d,250d,255d,290d,310d,325d,365d,390d);

    private Simulator.Scenario scenario(int uptime, int count, double target, List<Double> cohort) {
        return new Simulator.Scenario(FAST, FAST,5,150,uptime,600,8,900,12,45,80,
                count,6060,target,310d,cohort);
    }

    @Test void midrankHandlesTiesAndSampleLimits() {
        double[] a = {110,120,120,130};
        assertEquals(50, Simulator.percentile(a,120));
        assertEquals(0, Simulator.percentile(a,80));
        assertEquals(100, Simulator.percentile(a,150));
        assertEquals(120, Simulator.quantile(a,.50));
        assertEquals(127, Simulator.quantile(a,.90));
    }

    @Test void seededTrialsAreReproducibleAndConsistent() {
        var request = scenario(95,1000,315,List.of());
        var x = Simulator.compare(request,CATALOG);
        assertEquals(x.current(),Simulator.compare(request,CATALOG).current());
        assertEquals(x.current(),x.comparison());
        assertEquals(50,x.localPercentile());
        var a = x.current();
        assertTrue(a.p10() < a.median() && a.median() < a.p90());
        assertTrue(a.meanTps() > a.mean());
        assertEquals(1000,Arrays.stream(x.histogram().current()).sum());
        assertEquals(a.mean(),a.abilities().stream().mapToDouble(Simulator.Ability::dps).sum(),.04);
        assertTrue(a.abilities().stream().allMatch(v->v.landed() <= v.attempts()));
        assertTrue(a.targetPercent() > 0 && a.targetPercent() < 100);
    }

    @Test void downtimeCountsInFullFightDps() {
        var full = Simulator.compare(scenario(100,300,0,null),CATALOG);
        var half = Simulator.compare(scenario(50,300,10000,null),CATALOG);
        assertNull(full.current().targetPercent());
        assertEquals(0,half.current().targetPercent());
        assertTrue(half.current().mean() < .65 * full.current().mean());
    }

    @Test void realDpsCanBeRankedAgainstAnIndependentSample() {
        var x = Simulator.compare(scenario(95,100,315,SAMPLE),CATALOG);
        assertEquals("imported", x.reference());
        assertEquals(10, x.sampleSize());
        assertEquals(65, x.observedPercentile());
        assertEquals(272.5, x.referenceMedian());
        assertEquals(378.75, x.referenceP95());
    }

    @Test void rejectsInvalidInputsBeforeExpensiveWork() {
        assertThrows(IllegalArgumentException.class, ()->Simulator.compare(scenario(95,5001,0,null),CATALOG));
        assertThrows(IllegalArgumentException.class, ()->Simulator.compare(scenario(0,100,0,null),CATALOG));
        assertThrows(IllegalArgumentException.class, ()->Simulator.compare(scenario(95,100,0,List.of(1d)),CATALOG));
        assertThrows(IllegalArgumentException.class, ()->Simulator.compare(scenario(95,100,Double.NaN,null),CATALOG));
    }
}
