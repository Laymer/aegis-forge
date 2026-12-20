package io.aegisforge.parse;

import java.util.Locale;
import java.util.Map;
import java.util.concurrent.Semaphore;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/** GET /api/v1/armory/{realm}/{name}: the 17-slot mapping and the items missing from the catalogue. */
@RestController
@RequestMapping("/api/v1")
class ArmoryController {
    static final Pattern REALM = Pattern.compile("[a-z]{1,20}(?:-[a-z]{1,20}){0,3}");
    // WoW names are 2 to 12 letters. Forever names add a surname joined by a hyphen.
    static final Pattern NAME = Pattern.compile("\\p{L}{2,12}(?:-\\p{L}{2,12})?");
    private final GearCatalog catalog;
    private final ArmoryClient client;
    private final Semaphore slots = new Semaphore(2);

    ArmoryController(GearCatalog catalog, ArmoryClient client) {
        this.catalog = catalog;
        this.client = client;
    }

    @GetMapping("/armory/{realm}/{name}")
    ResponseEntity<?> armory(@PathVariable String realm, @PathVariable String name) {
        String r = realm.toLowerCase(Locale.ROOT), n = name.toLowerCase(Locale.ROOT);
        if (r.length() > 40 || !REALM.matcher(r).matches()) {
            throw new IllegalArgumentException("Use a realm slug of lowercase letters and hyphens, or forever.");
        }
        if (n.length() > 25 || !NAME.matcher(n).matches()) {
            throw new IllegalArgumentException("Use a character name of 2–12 letters, or firstname-surname.");
        }
        if (!slots.tryAcquire()) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Two armory requests are already running. Try again shortly."));
        }
        try {
            return ResponseEntity.ok(ArmoryMapper.map(client.equipment(r, n), r, n, client.namespace(), catalog));
        } finally {
            slots.release();
        }
    }

    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<?> invalid(IllegalArgumentException error) {
        return ResponseEntity.badRequest().body(Map.of("error", error.getMessage()));
    }

    @ExceptionHandler(ArmoryClient.Unavailable.class)
    ResponseEntity<?> unavailable(ArmoryClient.Unavailable error) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("error", error.getMessage()));
    }

    @ExceptionHandler(ArmoryClient.NotFound.class)
    ResponseEntity<?> notFound(ArmoryClient.NotFound error) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", error.getMessage()));
    }

    @ExceptionHandler(ArmoryClient.Upstream.class)
    ResponseEntity<?> upstream(ArmoryClient.Upstream error) {
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of("error", error.getMessage()));
    }
}
