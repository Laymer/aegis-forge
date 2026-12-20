package io.aegisforge.parse;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

import org.springframework.http.client.ClientHttpResponse;

/**
 * Reads an upstream response body through a bounded stream. It reads at most {@code max + 1}
 * bytes, so an oversized or endless body is abandoned (the caller closes the response) instead
 * of being buffered whole before a size check.
 */
final class BoundedBody {
    private BoundedBody() {}

    /** The body as UTF-8 text, or null when it is longer than {@code max} bytes. */
    static String read(ClientHttpResponse response, int max) throws IOException {
        long declared = response.getHeaders().getContentLength();
        if (declared > max) return null;
        try (var in = response.getBody()) {
            byte[] bytes = in.readNBytes(max + 1);
            return bytes.length > max ? null : new String(bytes, StandardCharsets.UTF_8);
        }
    }
}
