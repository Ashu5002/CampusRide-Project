package com.campusride.backend.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtil {

    private final String secret;
    private final long jwtExpirationMs;
    private Key signingKey;

    public JwtUtil(
        @Value("${app.jwt.secret:ReplaceThisWithAStrongRandomSecretKeyAtLeast32Chars}") String secret,
        @Value("${app.jwt.expiration-ms:86400000}") long jwtExpirationMs
    ) {
        this.secret = secret;
        this.jwtExpirationMs = jwtExpirationMs;
    }

    @PostConstruct
    private void init() {
        if (secret == null || secret.trim().isEmpty()) {
            throw new IllegalStateException("JWT secret (app.jwt.secret) is not configured.");
        }
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            // 32 bytes is a sensible minimum for HS256 keys
            throw new IllegalStateException("JWT secret is too short (must be at least 32 bytes). " +
                    "Please set a longer app.jwt.secret in application.properties or environment.");
        }
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateTokenForUser(Long userId, String email, String role) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("uid", userId);
        claims.put("role", role);
        if (email != null) claims.put("email", email);

        Date now = new Date();
        Date exp = new Date(now.getTime() + jwtExpirationMs);

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(email != null ? email : String.valueOf(userId))
                .setIssuedAt(now)
                .setExpiration(exp)
                .signWith(signingKey, SignatureAlgorithm.HS256)
                .compact();
    }
}
