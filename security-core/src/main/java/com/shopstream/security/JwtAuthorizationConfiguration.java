package com.shopstream.security;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.env.Environment;

@Configuration
public class JwtAuthorizationConfiguration {

    @Bean
    public FilterRegistrationBean<JwtAuthorizationFilter> jwtAuthorizationFilter(
            Environment environment) {
        FilterRegistrationBean<JwtAuthorizationFilter> registration =
                new FilterRegistrationBean<>();
        registration.setFilter(new JwtAuthorizationFilter(environment));
        registration.addUrlPatterns("/*");
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 20);
        return registration;
    }
}
