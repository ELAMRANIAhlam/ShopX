package com.shopx.exception;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;

class GlobalExceptionHandlerTest {
    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void mapsForbiddenToFrontendErrorShape() {
        ResponseEntity<?> response = handler.denied(new AccessDeniedException("admin role required"));
        assertEquals(HttpStatus.FORBIDDEN, response.getStatusCode());
        assertTrue(response.getBody().toString().contains("FORBIDDEN"));
    }

    @Test
    void handlesNullMessagesWithoutMapOfFailure() {
        ResponseEntity<?> response = handler.other(new RuntimeException());
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertTrue(response.getBody().toString().contains("INTERNAL_ERROR"));
    }
}
