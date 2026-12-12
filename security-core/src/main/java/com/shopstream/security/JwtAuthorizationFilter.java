package com.shopstream.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.crypto.SecretKey;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Enumeration;
import java.util.Set;

public class JwtAuthorizationFilter extends OncePerRequestFilter {

    private static final Set<String> PUBLIC_AUTH_POSTS =
            Set.of("/api/auth/login", "/api/auth/register");

    private final Environment environment;

    public JwtAuthorizationFilter(Environment environment) {
        this.environment = environment;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        if (!path.startsWith("/api/")) {
            return true;
        }

        if (PUBLIC_AUTH_POSTS.contains(path)
                && HttpMethod.POST.matches(request.getMethod())) {
            return true;
        }

        return ("/api/auth/oauth2/success".equals(path)
                && HttpMethod.GET.matches(request.getMethod()))
                || isPublicProductRead(request, path);
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String authorization = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (authorization == null || !authorization.startsWith("Bearer ")
                || authorization.length() == 7) {
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED,
                    "Authentication required");
            return;
        }

        String secret = environment.getProperty("jwt.secret");
        if (secret == null || secret.isBlank()) {
            writeError(response, HttpServletResponse.SC_SERVICE_UNAVAILABLE,
                    "JWT verification is not configured");
            return;
        }

        Claims claims;
        try {
            SecretKey key = Keys.hmacShaKeyFor(
                    secret.getBytes(StandardCharsets.UTF_8));
            claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(authorization.substring(7))
                    .getPayload();
        } catch (Exception exception) {
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED,
                    "Invalid or expired token");
            return;
        }

        String email = claims.getSubject();
        String role = claims.get("role", String.class);
        if (email == null || email.isBlank() || role == null
                || !Set.of("USER", "ADMIN").contains(role)) {
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED,
                    "Invalid token claims");
            return;
        }

        if (requiresAdmin(request.getRequestURI(), request.getMethod())
                && !"ADMIN".equals(role)) {
            writeError(response, HttpServletResponse.SC_FORBIDDEN,
                    "Administrator role required");
            return;
        }

        filterChain.doFilter(
                new TrustedIdentityRequest(request, email, role), response);
    }

    private boolean isPublicProductRead(HttpServletRequest request, String path) {
        return HttpMethod.GET.matches(request.getMethod())
                && (path.equals("/api/products")
                || path.startsWith("/api/products/"));
    }

    private boolean requiresAdmin(String path, String method) {
        boolean productWrite = (path.equals("/api/products")
                || path.startsWith("/api/products/"))
                && !HttpMethod.GET.matches(method);
        boolean orderStatusChange = path.matches(
                "^/api/orders/[^/]+/status$")
                && HttpMethod.PATCH.matches(method);
        return productWrite || orderStatusChange;
    }

    private void writeError(
            HttpServletResponse response, int status, String message)
            throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write("{\"error\":\"" + message + "\"}");
    }

    private static final class TrustedIdentityRequest
            extends HttpServletRequestWrapper {

        private final String email;
        private final String role;

        private TrustedIdentityRequest(
                HttpServletRequest request, String email, String role) {
            super(request);
            this.email = email;
            this.role = role;
        }

        @Override
        public String getHeader(String name) {
            if ("X-User-Email".equalsIgnoreCase(name)) {
                return email;
            }
            if ("X-User-Role".equalsIgnoreCase(name)) {
                return role;
            }
            return super.getHeader(name);
        }

        @Override
        public Enumeration<String> getHeaders(String name) {
            if ("X-User-Email".equalsIgnoreCase(name)) {
                return Collections.enumeration(Collections.singleton(email));
            }
            if ("X-User-Role".equalsIgnoreCase(name)) {
                return Collections.enumeration(Collections.singleton(role));
            }
            return super.getHeaders(name);
        }
    }
}
