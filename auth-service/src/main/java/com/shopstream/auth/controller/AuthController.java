package com.shopstream.auth.controller;

import com.shopstream.auth.model.User;
import com.shopstream.auth.dto.*;
import com.shopstream.auth.repository.UserRepository;
import com.shopstream.auth.security.JwtService;
import com.shopstream.auth.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // Gateway calls this to validate tokens
    @GetMapping("/validate")
    public ResponseEntity<String> validate(
            @RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Missing token");
        }
        String token = authHeader.substring(7);
        return ResponseEntity.ok("valid");
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(
            @RequestHeader("X-User-Email") String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(Map.of(
                "name", user.getName(),
                "email", user.getEmail(),
                "role", user.getRole().name(),
                "phone", user.getPhone() != null ? user.getPhone() : "",
                "defaultAddress", user.getDefaultAddress() != null ? user.getDefaultAddress() : "",
                "defaultCity", user.getDefaultCity() != null ? user.getDefaultCity() : "",
                "defaultState", user.getDefaultState() != null ? user.getDefaultState() : "",
                "defaultPin", user.getDefaultPin() != null ? user.getDefaultPin() : ""
        ));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @RequestHeader("X-User-Email") String email,
            @RequestBody UpdateProfileRequest request) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (request.getName() != null) user.setName(request.getName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getDefaultAddress() != null)
            user.setDefaultAddress(request.getDefaultAddress());
        if (request.getDefaultCity() != null)
            user.setDefaultCity(request.getDefaultCity());
        if (request.getDefaultState() != null)
            user.setDefaultState(request.getDefaultState());
        if (request.getDefaultPin() != null)
            user.setDefaultPin(request.getDefaultPin());

        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "name", user.getName(),
                "email", user.getEmail(),
                "phone", user.getPhone() != null ? user.getPhone() : "",
                "defaultAddress", user.getDefaultAddress() != null ? user.getDefaultAddress() : "",
                "defaultCity", user.getDefaultCity() != null ? user.getDefaultCity() : "",
                "defaultState", user.getDefaultState() != null ? user.getDefaultState() : "",
                "defaultPin", user.getDefaultPin() != null ? user.getDefaultPin() : ""
        ));
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestHeader("X-User-Email") String email,
            @RequestBody ChangePasswordRequest request) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(
                request.getCurrentPassword(), user.getPassword())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Current password is incorrect"));
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Password updated successfully"));
    }
}