package com.shopstream.auth.controller;

import com.shopstream.auth.model.Role;
import com.shopstream.auth.model.User;
import com.shopstream.auth.repository.UserRepository;
import com.shopstream.auth.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.view.RedirectView;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class OAuthController {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    /*
     * After Google redirects back here with user info,
     * we create/find the user and issue our own JWT.
     * Frontend gets JWT same as normal login.
     */
    @GetMapping("/oauth2/success")
    public RedirectView oauthSuccess(
            @AuthenticationPrincipal OAuth2User oauth2User) {

        String email = oauth2User.getAttribute("email");
        String name  = oauth2User.getAttribute("name");

        // Find or create user
        User user = userRepository.findByEmail(email)
                .orElseGet(() -> userRepository.save(
                        User.builder()
                                .email(email)
                                .name(name)
                                .password("GOOGLE_OAUTH")
                                .role(Role.USER)
                                .active(true)
                                .build()
                ));

        String token = jwtService.generateToken(user);

        // Redirect to frontend with token in URL
        // Frontend reads it and stores in localStorage
        return new RedirectView(
                "http://localhost:5173/oauth-callback?token=" + token +
                        "&name=" + name + "&email=" + email + "&role=" + user.getRole()
        );
    }
}