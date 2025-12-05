package com.campusride.backend.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.campusride.backend.service.UserService;
import com.campusride.backend.entity.User;
import com.campusride.backend.security.JwtUtil;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class AuthController {

    public static record RegisterRequest(String name, String email, String password) {}
    public static record RegisterResponse(Long id, String name, String email, String role, boolean verified) {}

    public static record LoginRequest(String email, String password) {}
    public static record LoginResponse(Long id, String name, String email, String role, boolean verified, String token) {}

    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UserService userService, JwtUtil jwtUtil, PasswordEncoder passwordEncoder){
        this.userService = userService;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req){
        try {
            User u = userService.register(req.name(), req.email(), req.password());

            var res = new RegisterResponse(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getRole(),
                u.isVerified()
            );

            return ResponseEntity.status(HttpStatus.CREATED).body(res);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Registration failed"));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req){
        try {
            // Debug log to see what we got
            System.out.println("DEBUG LOGIN attempt -> email: '" + req.email() + "', passwordLen=" + (req.password() == null ? 0 : req.password().length()));

            // Try to load user by email (keeps responsibility in service/repo)
            Optional<User> opt = userService.findByEmail(req.email());
            if (opt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Invalid email or password"));
            }

            User u = opt.get();
            String stored = u.getPasswordHash();

            // Determine whether stored password looks like a bcrypt hash
            boolean passwordMatches;
            if (stored != null && stored.startsWith("$2")) {
                // bcrypt-style hash -> use PasswordEncoder
                try {
                    passwordMatches = passwordEncoder.matches(req.password(), stored);
                } catch (Exception e) {
                    passwordMatches = false;
                }
            } else {
                // plain-text fallback (legacy)
                passwordMatches = req.password() != null && req.password().equals(stored);
            }

            if (!passwordMatches) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Invalid email or password"));
            }

            // Ensure verified (optional)
            if (!u.isVerified()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Account not verified"));
            }

            String token = jwtUtil.generateTokenForUser(u.getId(), u.getEmail(), u.getRole());

            var res = new LoginResponse(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getRole(),
                u.isVerified(),
                token
            );

            return ResponseEntity.ok(res);
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Login failed"));
        }
    }
}
