package com.shopstream.payment.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateOrderResponse {
    private String razorpayOrderId;
    private String currency;
    private Long amount;        // in paise (multiply by 100)
    private String keyId;       // frontend needs this to open checkout
}