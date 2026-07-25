package com.shopstream.gateway.filter;

import com.shopstream.gateway.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.UUID;

@Component
@Slf4j
public class AuthenticationFilter
        extends AbstractGatewayFilterFactory<AuthenticationFilter.Config> {

    private final JwtUtil jwtUtil;

    private static final List<String> PUBLIC_PATHS = List.of(
            "/api/auth/login",
            "/api/auth/register",
            "/api/auth/validate",
            "/api/products",
            "/actuator"
    );

    public AuthenticationFilter(JwtUtil jwtUtil) {
        super(Config.class);
        this.jwtUtil = jwtUtil;
    }

    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            ServerHttpRequest request = exchange.getRequest();
            String path = request.getPath().toString();
            String method = request.getMethod().name();

            // Generate unique trace ID for this request
            // This ID will follow the request across ALL services
            String traceId = request.getHeaders()
                    .getFirst("X-Trace-Id");
            if (traceId == null) {
                traceId = UUID.randomUUID()
                        .toString().replace("-", "").substring(0, 16);
            }

            final String finalTraceId = traceId;

            // Skip auth for OPTIONS preflight
            if (request.getMethod() == HttpMethod.OPTIONS) {
                return chain.filter(exchange.mutate()
                        .request(request.mutate()
                                .header("X-Trace-Id", finalTraceId)
                                .build())
                        .build());
            }

            boolean isPublic = PUBLIC_PATHS.stream()
                    .anyMatch(path::startsWith);

            if (isPublic) {
                log.info("[{}] PUBLIC {} {} → forwarding",
                        finalTraceId, method, path);

                ServerHttpRequest mutated = request.mutate()
                        .header("X-Trace-Id", finalTraceId)
                        .build();
                return chain.filter(exchange.mutate()
                        .request(mutated).build());
            }

            if (!request.getHeaders().containsKey(HttpHeaders.AUTHORIZATION)) {
                log.warn("[{}] REJECTED {} {} → missing auth header",
                        finalTraceId, method, path);
                return onError(exchange, HttpStatus.UNAUTHORIZED,
                        "Missing Authorization header");
            }

            String authHeader = request.getHeaders()
                    .getFirst(HttpHeaders.AUTHORIZATION);

            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                log.warn("[{}] REJECTED {} {} → invalid auth format",
                        finalTraceId, method, path);
                return onError(exchange, HttpStatus.UNAUTHORIZED,
                        "Invalid Authorization format");
            }

            String token = authHeader.substring(7);

            if (!jwtUtil.isTokenValid(token)) {
                log.warn("[{}] REJECTED {} {} → invalid token",
                        finalTraceId, method, path);
                return onError(exchange, HttpStatus.UNAUTHORIZED,
                        "Invalid or expired token");
            }

            String email = jwtUtil.extractEmail(token);
            String role  = jwtUtil.extractRole(token);

            log.info("[{}] AUTHENTICATED {} {} → user={} role={}",
                    finalTraceId, method, path, email, role);

            ServerHttpRequest mutatedRequest = request.mutate()
                    .header("X-User-Email", email)
                    .header("X-User-Role",  role)
                    .header("X-Trace-Id",   finalTraceId)
                    .build();

            return chain.filter(exchange.mutate()
                            .request(mutatedRequest).build())
                    .doOnSuccess(v -> log.info(
                            "[{}] COMPLETED {} {} → 200",
                            finalTraceId, method, path))
                    .doOnError(e -> log.error(
                            "[{}] FAILED {} {} → {}",
                            finalTraceId, method, path, e.getMessage()));
        };
    }

    private Mono<Void> onError(ServerWebExchange exchange,
                               HttpStatus status, String message) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().add("Content-Type", "application/json");
        byte[] bytes = ("{\"error\":\"" + message + "\"}").getBytes();
        var buffer = response.bufferFactory().wrap(bytes);
        return response.writeWith(Mono.just(buffer));
    }

    public static class Config {}
}