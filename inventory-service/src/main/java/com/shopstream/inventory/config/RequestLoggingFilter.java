package com.shopstream.inventory.config;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.Instant;

/*
 * This filter runs on EVERY request to this service.
 * It:
 * 1. Reads the traceId forwarded by the Gateway
 * 2. Puts it in MDC so every log line includes it
 * 3. Logs the incoming request and outgoing response
 * 4. Measures how long the request took
 *
 * In production this is how you get logs like:
 * [abc123def456] POST /api/orders → 201 in 145ms user=arjun@gmail.com
 */
@Component
@Slf4j
public class RequestLoggingFilter implements Filter {

    @Override
    public void doFilter(ServletRequest req,
                         ServletResponse res,
                         FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest  request  = (HttpServletRequest)  req;
        HttpServletResponse response = (HttpServletResponse) res;

        String traceId   = request.getHeader("X-Trace-Id");
        String userEmail = request.getHeader("X-User-Email");
        String method    = request.getMethod();
        String path      = request.getRequestURI();

        if (traceId == null) traceId = "local-" +
                Long.toHexString(System.currentTimeMillis());

        // Set MDC — now traceId appears on EVERY log line automatically
        MDC.put("traceId",   traceId);
        MDC.put("userEmail", userEmail != null ? userEmail : "anonymous");

        long start = System.currentTimeMillis();

        try {
            log.info("→ IN  {} {}", method, path);
            chain.doFilter(req, res);
            long ms = System.currentTimeMillis() - start;
            log.info("← OUT {} {} → {} in {}ms",
                    method, path, response.getStatus(), ms);

        } catch (Exception e) {
            long ms = System.currentTimeMillis() - start;
            log.error("✗ ERR {} {} → {} in {}ms — {}",
                    method, path, response.getStatus(), ms, e.getMessage());
            throw e;
        } finally {
            // Always clear MDC — thread pools reuse threads
            MDC.clear();
        }
    }
}