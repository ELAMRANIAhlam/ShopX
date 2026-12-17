package com.shopx.service;
import com.shopx.entity.Order; import org.springframework.stereotype.Service; import java.math.BigDecimal; import java.util.UUID;
@Service public class MockPaymentService implements PaymentService { public PaymentResult charge(Order order,BigDecimal amount){if(order==null||!"card".equalsIgnoreCase(order.getPaymentMethod()))return new PaymentResult(false,"cod",null);return new PaymentResult(true,"mock",UUID.randomUUID().toString());} }
