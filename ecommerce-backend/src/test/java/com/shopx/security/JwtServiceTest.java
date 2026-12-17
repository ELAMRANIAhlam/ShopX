package com.shopx.security;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

class JwtServiceTest {
    private static final String SECRET = "shopx-test-secret-key-with-at-least-32-bytes";

    @Test
    void createsAndValidatesAccessToken() {
        JwtService service = new JwtService(SECRET, 60_000);
        String token = service.token("demo@shopx.test", "USER");

        assertTrue(service.valid(token));
        assertEquals("demo@shopx.test", service.email(token));
    }

    @Test
    void rejectsMalformedToken() {
        JwtService service = new JwtService(SECRET, 60_000);
        assertFalse(service.valid("not-a-jwt"));
    }

    @Test
    void hashIsDeterministicForRefreshTokenLookup() {
        JwtService service = new JwtService(SECRET, 60_000);
        assertEquals(service.hash("refresh-token"), service.hash("refresh-token"));
        assertNotEquals(service.hash("refresh-token"), service.hash("other-token"));
    }
}
