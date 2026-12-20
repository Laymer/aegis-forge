package io.aegisforge.parse;

import static org.junit.jupiter.api.Assertions.*;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.ResponseEntity;

/** Starts the application without keys. No request leaves the process. */
@SpringBootTest(properties = {"WCL_CLIENT_ID=", "WCL_CLIENT_SECRET="})
class LogsControllerTest {
    @Autowired LogsController controller;
    @Autowired WarcraftLogs logs;

    @Test void withoutKeysTheImportIsOffAndSays503() {
        assertFalse(logs.configured());
        var error = assertThrows(WarcraftLogs.Failure.class, () -> controller.report("SynthCode0000001"));
        ResponseEntity<?> response = controller.failed(error);
        assertEquals(503, response.getStatusCode().value());
        assertTrue(((Map<?, ?>) response.getBody()).get("error").toString().contains(".env"));
    }

    @Test void invalidCodesAre400() {
        var error = assertThrows(IllegalArgumentException.class, () -> controller.report("not-a-code"));
        assertEquals(400, controller.invalid(error).getStatusCode().value());
    }
}
