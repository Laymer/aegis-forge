package io.aegisforge.parse;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonProperty;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

/**
 * Maps a Blizzard Profile API character equipment response onto the planner's 17 positional
 * slots. Items the catalogue lacks are listed so they can be added with the add-catalog-item runbook.
 */
public final class ArmoryMapper {
    static final List<String> SLOT_TYPES = List.of("HEAD", "NECK", "SHOULDER", "BACK", "CHEST", "WRIST",
            "HANDS", "WAIST", "LEGS", "FEET", "FINGER_1", "FINGER_2", "TRINKET_1", "TRINKET_2",
            "MAIN_HAND", "OFF_HAND", "RANGED");
    static final List<String> LABELS = List.of("Head", "Neck", "Shoulders", "Back", "Chest", "Wrists",
            "Hands", "Waist", "Legs", "Feet", "Ring 1", "Ring 2", "Trinket 1", "Trinket 2", "Main hand",
            "Shield", "Ranged");
    private static final JsonMapper JSON = JsonMapper.builder()
            .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();

    public record Missing(int slot, String label, int id, String name) {}
    public record Result(String name, String realm, String namespace, List<Integer> ids, List<Missing> missing,
                  List<String> ignored, List<String> issues) {}

    record Profile(Character character, @JsonProperty("equipped_items") List<Equipped> equippedItems) {}
    record Character(String name) {}
    record Equipped(Ref item, Slot slot, Object name) {}
    record Ref(Long id) {}
    record Slot(String type) {}

    private ArmoryMapper() {}

    static Result map(String body, String realm, String fallbackName, String namespace, GearCatalog catalog) {
        Profile profile;
        try {
            profile = JSON.readValue(body, Profile.class);
        } catch (JacksonException e) {
            throw new ArmoryClient.Upstream("The armory returned an unexpected format.");
        }
        if (profile == null || profile.equippedItems() == null) {
            throw new ArmoryClient.Upstream("The armory response has no equipped items.");
        }
        var ids = Arrays.asList(new Integer[SLOT_TYPES.size()]);
        var missing = new ArrayList<Missing>();
        var ignored = new ArrayList<String>();
        var issues = new ArrayList<String>();
        for (Equipped e : profile.equippedItems().subList(0, Math.min(40, profile.equippedItems().size()))) {
            String type = e == null || e.slot() == null ? null : e.slot().type();
            int n = type == null ? -1 : SLOT_TYPES.indexOf(type);
            if (n < 0) {
                if (type != null) ignored.add(trim(type, 20));
                continue;
            }
            Long raw = e.item() == null ? null : e.item().id();
            if (raw == null || raw <= 0 || raw >= 1_000_000_000L) {
                issues.add(LABELS.get(n) + ": invalid item ID");
                continue;
            }
            int id = raw.intValue();
            if (catalog.fits(n, id)) ids.set(n, id);
            else if (catalog.known(id)) issues.add(LABELS.get(n) + ": item " + id + " belongs to another slot");
            else missing.add(new Missing(n, LABELS.get(n), id, label(e.name())));
        }
        String name = profile.character() != null && profile.character().name() != null
                ? trim(profile.character().name(), 40) : fallbackName;
        return new Result(name, realm, namespace, ids, List.copyOf(missing), List.copyOf(ignored), List.copyOf(issues));
    }

    private static String label(Object name) {
        if (name instanceof String s) return trim(s, 80);
        if (name instanceof Map<?, ?> m && m.get("en_US") instanceof String s) return trim(s, 80);
        return "";
    }

    private static String trim(String s, int max) {
        return s.length() > max ? s.substring(0, max) : s;
    }
}
