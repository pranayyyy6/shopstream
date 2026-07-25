package com.shopstream.payment.model;

public enum PaymentStatus {
    PENDING,     // payment initiated
    PROCESSING,  // being processed by gateway
    SUCCESS,     // payment successful
    FAILED,      // payment failed
    REFUNDED     // payment refunded
}