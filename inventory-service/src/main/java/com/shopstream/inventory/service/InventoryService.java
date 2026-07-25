package com.shopstream.inventory.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopstream.inventory.event.OrderEvent;
import com.shopstream.inventory.event.StockEvent;
import com.shopstream.inventory.model.*;
import com.shopstream.inventory.repository.InventoryRepository;
import com.shopstream.inventory.repository.StockReservationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final StockReservationRepository reservationRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    @Transactional
    public void processOrderCreated(OrderEvent event) {
        String traceId = MDC.get("traceId");

        log.info(" INVENTORY PROCESSING — traceId={} orderId={} items={}",
                traceId,
                event.getOrderId(),
                event.getItems().size());

        for (OrderEvent.OrderItemEvent item : event.getItems()) {
            processItem(event.getOrderId(), item);
        }

        log.info(" INVENTORY PROCESSING COMPLETE — orderId={}",
                event.getOrderId());
    }

    private void processItem(UUID orderId,
                             OrderEvent.OrderItemEvent item) {

        log.info(" STOCK CHECK — productId={} productName={} requested={}",
                item.getProductId(),
                item.getProductName(),
                item.getQuantity());

        // Pessimistic lock — prevents overselling
        Inventory inventory = inventoryRepository
                .findByProductIdWithLock(item.getProductId())
                .orElseGet(() -> {
                    log.warn(" PRODUCT NOT IN INVENTORY — productId={} — creating with default stock",
                            item.getProductId());
                    return createInventory(item);
                });

        log.info(" STOCK STATUS — productId={} available={} reserved={} status={}",
                item.getProductId(),
                inventory.getAvailableQuantity(),
                inventory.getReservedQuantity(),
                inventory.getStatus());

        if (inventory.getAvailableQuantity() >= item.getQuantity()) {

            int before = inventory.getAvailableQuantity();

            // Reserve the stock
            inventory.setAvailableQuantity(
                    inventory.getAvailableQuantity() - item.getQuantity());
            inventory.setReservedQuantity(
                    inventory.getReservedQuantity() + item.getQuantity());

            updateStockStatus(inventory);
            inventoryRepository.save(inventory);

            // Record reservation for potential rollback
            StockReservation reservation = StockReservation.builder()
                    .orderId(orderId)
                    .productId(item.getProductId())
                    .quantity(item.getQuantity())
                    .status(ReservationStatus.RESERVED)
                    .build();
            reservationRepository.save(reservation);

            log.info("STOCK RESERVED  — productId={} productName={} " +
                            "reserved={} before={} after={} status={}",
                    item.getProductId(),
                    item.getProductName(),
                    item.getQuantity(),
                    before,
                    inventory.getAvailableQuantity(),
                    inventory.getStatus());

            publishStockEvent(orderId, item, inventory, "STOCK_RESERVED");

            // Low stock warning
            if (inventory.getStatus() == StockStatus.LOW_STOCK) {
                log.warn("⚠️ LOW STOCK ALERT — productId={} productName={} remaining={}",
                        item.getProductId(),
                        item.getProductName(),
                        inventory.getAvailableQuantity());
                publishStockEvent(orderId, item, inventory, "LOW_STOCK_ALERT");
            }

            // Out of stock warning
            if (inventory.getStatus() == StockStatus.OUT_OF_STOCK) {
                log.warn(" OUT OF STOCK — productId={} productName={}",
                        item.getProductId(),
                        item.getProductName());
            }

        } else {
            // Not enough stock
            log.warn("STOCK INSUFFICIENT  — productId={} productName={} " +
                            "requested={} available={}",
                    item.getProductId(),
                    item.getProductName(),
                    item.getQuantity(),
                    inventory.getAvailableQuantity());

            publishStockEvent(orderId, item, inventory, "STOCK_INSUFFICIENT");
        }
    }

    private void updateStockStatus(Inventory inventory) {
        if (inventory.getAvailableQuantity() == 0) {
            inventory.setStatus(StockStatus.OUT_OF_STOCK);
        } else if (inventory.getAvailableQuantity()
                <= inventory.getLowStockThreshold()) {
            inventory.setStatus(StockStatus.LOW_STOCK);
        } else {
            inventory.setStatus(StockStatus.IN_STOCK);
        }
    }

    private Inventory createInventory(OrderEvent.OrderItemEvent item) {
        Inventory inv = Inventory.builder()
                .productId(item.getProductId())
                .productName(item.getProductName())
                .availableQuantity(100)
                .reservedQuantity(0)
                .lowStockThreshold(10)
                .status(StockStatus.IN_STOCK)
                .build();
        log.info(" INVENTORY CREATED — productId={} defaultStock=100",
                item.getProductId());
        return inventoryRepository.save(inv);
    }

    private void publishStockEvent(UUID orderId,
                                   OrderEvent.OrderItemEvent item,
                                   Inventory inventory,
                                   String eventType) {
        try {
            StockEvent event = StockEvent.builder()
                    .orderId(orderId)
                    .productId(item.getProductId())
                    .productName(item.getProductName())
                    .eventType(eventType)
                    .quantity(item.getQuantity())
                    .remainingStock(inventory.getAvailableQuantity())
                    .occurredAt(LocalDateTime.now())
                    .build();

            String json = objectMapper.writeValueAsString(event);
            kafkaTemplate.send("stock.events", orderId.toString(), json);

            log.info(" STOCK EVENT PUBLISHED → topic=stock.events " +
                            "eventType={} orderId={} productId={}",
                    eventType, orderId, item.getProductId());

        } catch (Exception e) {
            log.error(" STOCK EVENT PUBLISH FAILED — orderId={} eventType={} error={}",
                    orderId, eventType, e.getMessage());
        }
    }
}