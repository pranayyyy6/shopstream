package com.shopstream.payment.event;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/*
 * This event is published after payment processing.
 * Order Service listens to this and updates order status.
 * Notification Service listens and sends email.
 *
 * Interview point: "How do you coordinate between services?"
 * Answer: "Services don't call each other directly.
 * Payment publishes an event. Order and Notification
 * independently react to it. Complete decoupling."
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentEvent {
    private UUID paymentId;
    private UUID orderId;
    private String customerEmail;
    private BigDecimal amount;
    private String status;        // SUCCESS or FAILED
    private String transactionId;
    private String failureReason;
    private LocalDateTime occurredAt;
}