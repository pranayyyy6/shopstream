package com.shopstream.payment.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateOrderRequest {
    private UUID orderId;
    private BigDecimal amount;
    private String customerEmail;
    private String currency;   // INR
}