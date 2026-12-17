package com.shopx.service;
import com.shopx.entity.Order; import java.math.BigDecimal;
public interface PaymentService { PaymentResult charge(Order order, BigDecimal amount); record PaymentResult(boolean success,String provider,String transactionId){} }
