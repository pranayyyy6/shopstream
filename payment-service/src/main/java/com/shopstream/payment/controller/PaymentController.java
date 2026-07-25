package com.shopstream.payment.controller;

import com.shopstream.payment.dto.*;
import com.shopstream.payment.model.Payment;
import com.shopstream.payment.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Slf4j
public class PaymentController {

    private final PaymentService paymentService;

    /*
     * Frontend calls this first to create a Razorpay order.
     * Returns the razorpayOrderId and keyId needed to open checkout.
     */
    @PostMapping("/create-order")
    public ResponseEntity<CreateOrderResponse> createOrder(
            @RequestBody CreateOrderRequest request) {
        try {
            return ResponseEntity.ok(
                    paymentService.createRazorpayOrder(request));
        } catch (Exception e) {
            log.error("Failed to create Razorpay order", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /*
     * Frontend calls this AFTER Razorpay checkout succeeds.
     * We verify the signature and confirm the payment.
     */
    @PostMapping("/verify")
    public ResponseEntity<Payment> verifyPayment(
            @RequestBody VerifyPaymentRequest request) {
        try {
            Payment payment =
                    paymentService.verifyAndCompletePayment(request);
            return ResponseEntity.ok(payment);
        } catch (Exception e) {
            log.error("Payment verification failed", e);
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<Payment> getByOrderId(
            @PathVariable UUID orderId) {
        return paymentService.getPaymentByOrderId(orderId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/customer/{email}")
    public ResponseEntity<List<Payment>> getByCustomer(
            @PathVariable String email) {
        return ResponseEntity.ok(
                paymentService.getPaymentsByCustomer(email));
    }
}