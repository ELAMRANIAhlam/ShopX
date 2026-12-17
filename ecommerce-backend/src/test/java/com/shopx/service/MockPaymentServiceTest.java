package com.shopx.service;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigDecimal;
import com.shopx.entity.Order;
import org.junit.jupiter.api.Test;

class MockPaymentServiceTest {
    @Test
    void returnsSuccessfulChargeWithReference() {
        Order order = new Order();
        order.setPaymentMethod("card");
        PaymentService.PaymentResult result = new MockPaymentService().charge(order, BigDecimal.TEN);
        assertTrue(result.success());
        assertEquals("mock", result.provider());
        assertNotNull(result.transactionId());
        assertFalse(result.transactionId().isBlank());
    }
}
