package com.campusride.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;

import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

import com.campusride.backend.security.JwtUtil;
import com.campusride.backend.security.JwtRequestFilter;
import com.campusride.backend.service.UserService;
import org.springframework.context.annotation.Lazy;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);
        config.setAllowedOriginPatterns(List.of("http://localhost:*", "http://127.0.0.1:*"));
        config.addAllowedHeader("*");
        config.addAllowedMethod("*");

        UrlBasedCorsConfigurationSource src = new UrlBasedCorsConfigurationSource();
        src.registerCorsConfiguration("/**", config);

        return src;
    }

    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http,
            @Lazy JwtUtil jwtUtil,
            @Lazy UserService userService
    ) throws Exception {

        // Create filter HERE (don't autowire it at class level)
        JwtRequestFilter jwtRequestFilter = new JwtRequestFilter(jwtUtil, userService);

        http
            .csrf(cs -> cs.disable())
            .cors(c -> {})
            .formLogin(f -> f.disable())
            .httpBasic(b -> b.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/debug/**").permitAll()
                .requestMatchers("/api/rides/**").permitAll()
                
                // 🚀 FIX: Allow WebSocket and Chat History endpoints
                .requestMatchers("/ws/**").permitAll() 
                .requestMatchers("/api/chat/**").permitAll() 
                
                .requestMatchers("/api/bookings/**").permitAll()
                .anyRequest().permitAll()
            );

        http.addFilterBefore(jwtRequestFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}