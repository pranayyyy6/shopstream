package com.shopstream.order.service;

import com.shopstream.order.dto.*;
import com.shopstream.order.event.OrderEvent;
import com.shopstream.order.exception.OrderNotFoundException;
import com.shopstream.order.model.*;
import com.shopstream.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final com.fasterxml.jackson.databind.ObjectMapper objectMapper;

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        String traceId = MDC.get("traceId");

        log.info("ORDER CREATING — traceId={} customer={} items={}",
                traceId,
                request.getCustomerEmail(),
                request.getItems().size());

        // Calculate total from items
        BigDecimal totalAmount = request.getItems().stream()
                .map(item -> item.getUnitPrice()
                        .multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        log.info(" ORDER TOTAL CALCULATED — amount={}", totalAmount);

        // Build Order entity
        Order order = Order.builder()
                .customerEmail(request.getCustomerEmail())
                .customerName(request.getCustomerName())
                .shippingAddress(request.getShippingAddress())
                .status(OrderStatus.PENDING)
                .totalAmount(totalAmount)
                .build();

        // Build OrderItems
        List<OrderItem> items = request.getItems().stream()
                .map(itemReq -> OrderItem.builder()
                        .order(order)
                        .productId(itemReq.getProductId())
                        .productName(itemReq.getProductName())
                        .quantity(itemReq.getQuantity())
                        .unitPrice(itemReq.getUnitPrice())
                        .subtotal(itemReq.getUnitPrice()
                                .multiply(BigDecimal.valueOf(itemReq.getQuantity())))
                        .build())
                .collect(Collectors.toList());

        order.setItems(items);
        Order savedOrder = orderRepository.save(order);

        log.info(" ORDER SAVED — orderId={} status=PENDING traceId={}",
                savedOrder.getId(), traceId);

        // Publish to Kafka AFTER successful DB save
        publishOrderEvent(savedOrder, "order.created");

        return mapToResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(UUID id) {
        log.info(" ORDER FETCH — orderId={}", id);
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException(id.toString()));
        return mapToResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersByCustomer(String email) {
        log.info("ORDERS FETCH — customer={}", email);
        return orderRepository.findByCustomerEmail(email)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse updateOrderStatus(UUID id, OrderStatus newStatus) {
        log.info(" ORDER STATUS UPDATE — orderId={} newStatus={}",
                id, newStatus);

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException(id.toString()));

        OrderStatus oldStatus = order.getStatus();
        order.setStatus(newStatus);
        Order updated = orderRepository.save(order);

        log.info(" ORDER STATUS UPDATED — orderId={} {} → {}",
                id, oldStatus, newStatus);

        publishOrderEvent(updated, "order.updated");
        return mapToResponse(updated);
    }

    private void publishOrderEvent(Order order, String topic) {
        try {
            OrderEvent event = OrderEvent.builder()
                    .orderId(order.getId())
                    .customerEmail(order.getCustomerEmail())
                    .customerName(order.getCustomerName())
                    .status(order.getStatus().name())
                    .totalAmount(order.getTotalAmount())
                    .occurredAt(LocalDateTime.now())
                    .items(order.getItems().stream()
                            .map(item -> OrderEvent.OrderItemEvent.builder()
                                    .productId(item.getProductId())
                                    .productName(item.getProductName())
                                    .quantity(item.getQuantity())
                                    .unitPrice(item.getUnitPrice())
                                    .build())
                            .collect(Collectors.toList()))
                    .build();

            String eventJson = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(topic, order.getId().toString(), eventJson);

            log.info("ORDER EVENT PUBLISHED → topic={} orderId={}",
                    topic, order.getId());

        } catch (Exception e) {
            log.error("❌KAFKA PUBLISH FAILED — orderId={} topic={} error={}",
                    order.getId(), topic, e.getMessage());
        }
    }

    private OrderResponse mapToResponse(Order order) {
        List<OrderResponse.OrderItemResponse> itemResponses = order.getItems()
                .stream()
                .map(item -> OrderResponse.OrderItemResponse.builder()
                        .productId(item.getProductId())
                        .productName(item.getProductName())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .subtotal(item.getSubtotal())
                        .build())
                .collect(Collectors.toList());

        return OrderResponse.builder()
                .id(order.getId())
                .customerEmail(order.getCustomerEmail())
                .customerName(order.getCustomerName())
                .status(order.getStatus())
                .totalAmount(order.getTotalAmount())
                .shippingAddress(order.getShippingAddress())
                .items(itemResponses)
                .createdAt(order.getCreatedAt())
                .build();
    }
}