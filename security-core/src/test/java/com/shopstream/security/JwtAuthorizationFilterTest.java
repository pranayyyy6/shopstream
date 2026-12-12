package com.shopstream.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;

class JwtAuthorizationFilterTest {

    private static final String SECRET =
            "test-only-shopstream-signing-key-at-least-32-bytes";

    private JwtAuthorizationFilter filter;

    @BeforeEach
    void setUp() {
        MockEnvironment environment = new MockEnvironment()
                .withProperty("jwt.secret", SECRET);
        filter = new JwtAuthorizationFilter(environment);
    }

    @Test
    void rejectsProtectedRequestsWithoutBearerToken() throws Exception {
        MockHttpServletResponse response = invoke(
                request("GET", "/api/orders", null, null));

        assertThat(response.getStatus()).isEqualTo(401);
    }

    @Test
    void overwritesUntrustedIdentityHeadersFromVerifiedClaims() throws Exception {
        MockHttpServletRequest request = request(
                "GET",
                "/api/orders/customer/alice@example.com",
                token("alice@example.com", "USER"),
                "attacker@example.com");
        request.addHeader("X-User-Role", "ADMIN");
        MockFilterChain chain = new MockFilterChain();
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilter(request, response, chain);

        HttpServletRequest forwarded =
                (HttpServletRequest) chain.getRequest();
        assertThat(response.getStatus()).isEqualTo(200);
        assertThat(forwarded.getHeader("X-User-Email"))
                .isEqualTo("alice@example.com");
        assertThat(forwarded.getHeader("X-User-Role")).isEqualTo("USER");
    }

    @Test
    void rejectsUserRoleForAdminOnlyOrderStatusChanges() throws Exception {
        MockHttpServletResponse response = invoke(request(
                "PATCH",
                "/api/orders/123/status",
                token("alice@example.com", "USER"),
                null));

        assertThat(response.getStatus()).isEqualTo(403);
    }

    @Test
    void allowsAnonymousProductReads() throws Exception {
        MockFilterChain chain = new MockFilterChain();
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilter(request("GET", "/api/products", null, null),
                response, chain);

        assertThat(response.getStatus()).isEqualTo(200);
        assertThat(chain.getRequest()).isNotNull();
    }

    private MockHttpServletResponse invoke(MockHttpServletRequest request)
            throws Exception {
        MockHttpServletResponse response = new MockHttpServletResponse();
        filter.doFilter(request, response, new MockFilterChain());
        return response;
    }

    private MockHttpServletRequest request(
            String method, String path, String token, String spoofedEmail) {
        MockHttpServletRequest request = new MockHttpServletRequest(method, path);
        request.setServletPath(path);
        if (token != null) {
            request.addHeader("Authorization", "Bearer " + token);
        }
        if (spoofedEmail != null) {
            request.addHeader("X-User-Email", spoofedEmail);
        }
        return request;
    }

    private String token(String email, String role) {
        return Jwts.builder()
                .subject(email)
                .claim("role", role)
                .signWith(Keys.hmacShaKeyFor(
                        SECRET.getBytes(StandardCharsets.UTF_8)))
                .compact();
    }
}
