package com.shopstream.order.controller;

import com.shopstream.order.dto.OrderRequest;
import com.shopstream.order.dto.OrderResponse;
import com.shopstream.order.service.OrderService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(OrderController.class)
@AutoConfigureMockMvc(addFilters = false)
class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private OrderService orderService;

    @Test
    void createsOrderForAuthenticatedUserNotRequestBodyEmail() throws Exception {
        when(orderService.createOrder(any(OrderRequest.class)))
                .thenAnswer(invocation -> OrderResponse.builder()
                        .customerEmail(invocation.<OrderRequest>getArgument(0)
                                .getCustomerEmail())
                        .build());

        mockMvc.perform(post("/api/orders")
                        .header("X-User-Email", "verified@example.com")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "customerEmail": "attacker@example.com",
                                  "customerName": "Customer",
                                  "shippingAddress": "123 Test Street",
                                  "items": [{
                                    "productId": "123e4567-e89b-12d3-a456-426614174000",
                                    "productName": "Item",
                                    "quantity": 1,
                                    "unitPrice": 10.00
                                  }]
                                }
                                """))
                .andExpect(status().isCreated());

        verify(orderService).createOrder(argThat(request ->
                "verified@example.com".equals(request.getCustomerEmail())));
    }

    @Test
    void refusesOrdersForAnotherCustomer() throws Exception {
        UUID orderId = UUID.randomUUID();
        when(orderService.getOrderById(orderId)).thenReturn(
                OrderResponse.builder()
                        .id(orderId)
                        .customerEmail("owner@example.com")
                        .build());

        mockMvc.perform(get("/api/orders/{id}", orderId)
                        .header("X-User-Email", "other@example.com"))
                .andExpect(status().isForbidden());
    }

    @Test
    void refusesAnotherCustomersOrderHistory() throws Exception {
        mockMvc.perform(get("/api/orders/customer/{email}", "owner@example.com")
                        .header("X-User-Email", "other@example.com"))
                .andExpect(status().isForbidden());

        verify(orderService, never()).getOrdersByCustomer(any());
    }
}
