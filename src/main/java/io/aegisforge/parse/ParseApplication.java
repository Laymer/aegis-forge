package io.aegisforge.parse;

import java.util.Map;
import java.util.concurrent.Semaphore;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class ParseApplication {
    public static void main(String[] args) {
        var app = new SpringApplication(ParseApplication.class);
        // The executable jar stays local unless the Compose network explicitly overrides this.
        app.setDefaultProperties(Map.of("server.address", "127.0.0.1",
                "server.error.include-message", "never", "spring.jackson.deserialization.fail-on-unknown-properties", "true"));
        app.run(args);
    }
}

@RestController
@RequestMapping("/api/v1")
class ParseController {
    private final GearCatalog catalog;
    private final Semaphore slots = new Semaphore(2);

    ParseController(GearCatalog catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/health")
    Map<String, String> health() {
        return Map.of("status", "UP", "model", "shield-1");
    }

    @PostMapping("/simulate")
    ResponseEntity<?> simulate(@RequestBody Simulator.Scenario scenario) {
        if (!slots.tryAcquire()) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Two simulations are already running. Try again shortly."));
        }
        try {
            return ResponseEntity.ok(Simulator.compare(scenario, catalog));
        } finally {
            slots.release();
        }
    }

    // Shares the two simulation slots with /simulate.
    @PostMapping("/upgrades")
    ResponseEntity<?> upgrades(@RequestBody UpgradePlanner.Request request) {
        if (!slots.tryAcquire()) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Two simulations are already running. Try again shortly."));
        }
        try {
            return ResponseEntity.ok(UpgradePlanner.plan(request, catalog));
        } finally {
            slots.release();
        }
    }

    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<?> invalid(IllegalArgumentException error) {
        return ResponseEntity.badRequest().body(Map.of("error", error.getMessage()));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<?> malformed() {
        return ResponseEntity.badRequest().body(Map.of("error", "Check the JSON fields and numeric values."));
    }
}
