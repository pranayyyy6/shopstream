package com.shopstream.payment.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "payments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private UUID orderId;

    @Column(nullable = false)
    private String customerEmail;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status;

    @Enumerated(EnumType.STRING)
    @Column
    private PaymentMethod paymentMethod;

    // Razorpay specific fields
    @Column
    private String razorpayOrderId;      // order_xxx from Razorpay

    @Column
    private String razorpayPaymentId;    // pay_xxx from Razorpay

    @Column
    private String razorpaySignature;    // verification signature

    @Column
    private String failureReason;

    @Column
    private String maskedCard;

    @Column
    private String upiId;

    // COD specific
    @Column
    @Builder.Default
    private Boolean isCOD = false;

    @CreationTimestamp
    private LocalDateTime createdAt;

    private LocalDateTime processedAt;
}