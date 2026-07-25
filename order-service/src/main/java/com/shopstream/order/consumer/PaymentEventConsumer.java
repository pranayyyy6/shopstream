package com.shopstream.order.consumer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
import com.shopstream.order.model.OrderStatus;
import com.shopstream.order.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentEventConsumer {

    private final OrderService orderService;
    private final ObjectMapper objectMapper;

    /*
     * Listens to payment.completed — update order to CONFIRMED.
     * Listens to payment.failed    — update order to CANCELLED.
     *
     * This is the Saga pattern completing itself:
     * Order created → Payment processed → Order updated
     * Each step is a local transaction publishing an event.
     * If payment fails → compensating transaction cancels order.
     */
    @KafkaListener(
            topics = "payment.completed",
            groupId = "order-payment-completed-group"
    )
    public void onPaymentCompleted(String eventJson) {
        try {
            JsonNode event = objectMapper.readTree(eventJson);
            UUID orderId = UUID.fromString(
                    event.get("orderId").asText());

            log.info("=== ORDER SERVICE — payment completed for: {} ===",
                    orderId);

            orderService.updateOrderStatus(orderId, OrderStatus.CONFIRMED);
            log.info("Order {} updated to CONFIRMED", orderId);

        } catch (Exception e) {
            log.error("Failed to process payment.completed event", e);
        }
    }

    @KafkaListener(
            topics = "payment.failed",
            groupId = "order-payment-failed-group"
    )
    public void onPaymentFailed(String eventJson) {
        try {
            JsonNode event = objectMapper.readTree(eventJson);
            UUID orderId = UUID.fromString(
                    event.get("orderId").asText());
            String reason = event.get("failureReason").asText();

            log.warn("=== ORDER SERVICE — payment failed for: {} | {} ===",
                    orderId, reason);

            orderService.updateOrderStatus(orderId, OrderStatus.CANCELLED);
            log.warn("Order {} CANCELLED due to payment failure", orderId);

        } catch (Exception e) {
            log.error("Failed to process payment.failed event", e);
        }
    }
}