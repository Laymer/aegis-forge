package io.aegisforge.parse;

import java.util.Map;
import java.util.concurrent.Semaphore;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Opt-in report import. Without keys in the environment it answers 503 and Parse Lab offers the paste-in. */
@RestController
@RequestMapping("/api/v1")
class LogsController {
    private final WarcraftLogs logs;
    private final Semaphore slots = new Semaphore(1);

    LogsController(WarcraftLogs logs) {
        this.logs = logs;
    }

    @GetMapping("/logs/{code}")
    ResponseEntity<?> report(@PathVariable String code) {
        if (!slots.tryAcquire()) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "An import is already running. Try again shortly."));
        }
        try {
            return ResponseEntity.ok(logs.report(code));
        } finally {
            slots.release();
        }
    }

    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<?> invalid(IllegalArgumentException error) {
        return ResponseEntity.badRequest().body(Map.of("error", error.getMessage()));
    }

    @ExceptionHandler(WarcraftLogs.Failure.class)
    ResponseEntity<?> failed(WarcraftLogs.Failure error) {
        return ResponseEntity.status(error.status).body(Map.of("error", error.getMessage()));
    }
}
