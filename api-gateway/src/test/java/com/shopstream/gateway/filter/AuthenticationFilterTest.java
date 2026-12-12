package com.shopstream.gateway.filter;

import com.shopstream.gateway.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class AuthenticationFilterTest {

    private JwtUtil jwtUtil;
    private GatewayFilter filter;

    @BeforeEach
    void setUp() {
        jwtUtil = mock(JwtUtil.class);
        filter = new AuthenticationFilter(jwtUtil)
                .apply(new AuthenticationFilter.Config());
    }

    @Test
    void allowsAnonymousProductReadsAndDropsSpoofedIdentityHeaders() {
        ServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/products")
                        .header("X-User-Email", "attacker@example.com")
                        .header("X-User-Role", "ADMIN")
                        .build());
        AtomicReference<ServerWebExchange> forwarded = new AtomicReference<>();

        filter.filter(exchange, request -> {
            forwarded.set(request);
            return Mono.empty();
        }).block();

        assertThat(forwarded.get()).isNotNull();
        assertThat(forwarded.get().getRequest().getHeaders()
                .getFirst("X-User-Email")).isNull();
        assertThat(forwarded.get().getRequest().getHeaders()
                .getFirst("X-User-Role")).isNull();
    }

    @Test
    void rejectsAnonymousProductWrites() {
        ServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.post("/api/products").build());

        filter.filter(exchange, request -> Mono.empty()).block();

        assertThat(exchange.getResponse().getStatusCode().value()).isEqualTo(401);
    }

    @Test
    void rejectsNonAdminProductWrites() {
        authenticateAs("USER");
        ServerWebExchange exchange = authenticatedRequest(
                MockServerHttpRequest.delete("/api/products/123"));

        filter.filter(exchange, request -> Mono.empty()).block();

        assertThat(exchange.getResponse().getStatusCode().value()).isEqualTo(403);
    }

    @Test
    void rejectsNonAdminOrderStatusChanges() {
        authenticateAs("USER");
        ServerWebExchange exchange = authenticatedRequest(
                MockServerHttpRequest.patch("/api/orders/123/status"));

        filter.filter(exchange, request -> Mono.empty()).block();

        assertThat(exchange.getResponse().getStatusCode().value()).isEqualTo(403);
    }

    @Test
    void allowsAdminWritesAndReplacesSpoofedIdentityHeaders() {
        authenticateAs("ADMIN");
        ServerWebExchange exchange = authenticatedRequest(
                MockServerHttpRequest.post("/api/products")
                        .header("X-User-Email", "attacker@example.com")
                        .header("X-User-Role", "USER"));
        AtomicReference<ServerWebExchange> forwarded = new AtomicReference<>();

        filter.filter(exchange, request -> {
            forwarded.set(request);
            return Mono.empty();
        }).block();

        assertThat(forwarded.get()).isNotNull();
        assertThat(forwarded.get().getRequest().getHeaders()
                .getFirst("X-User-Email")).isEqualTo("admin@example.com");
        assertThat(forwarded.get().getRequest().getHeaders()
                .getFirst("X-User-Role")).isEqualTo("ADMIN");
    }

    private void authenticateAs(String role) {
        when(jwtUtil.isTokenValid("token")).thenReturn(true);
        when(jwtUtil.extractEmail("token")).thenReturn("admin@example.com");
        when(jwtUtil.extractRole("token")).thenReturn(role);
    }

    private ServerWebExchange authenticatedRequest(
            MockServerHttpRequest.BaseBuilder<?> request) {
        return MockServerWebExchange.from(request.header(
                "Authorization", "Bearer token").build());
    }
}
