package com.campusride.backend.security;

import java.io.IOException;
import java.util.List;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.authentication.AnonymousAuthenticationToken;

import com.campusride.backend.service.UserService;
import com.campusride.backend.entity.User;

@Component
public class JwtRequestFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(JwtRequestFilter.class);

    private final JwtUtil jwtUtil;
    private final UserService userService;

    public JwtRequestFilter(JwtUtil jwtUtil, UserService userService) {
        this.jwtUtil = jwtUtil;
        this.userService = userService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {

        final String authHeader = req.getHeader("Authorization");
        String token = null;
        String email = null;

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
            try {
                email = jwtUtil.extractUsername(token); // expected to return the user's email
            } catch (Exception e) {
                // log with throwable as separate parameter (logger is SLF4J)
                logger.debug("JwtRequestFilter: failed to extract username from token", e);
                email = null;
            }
        }

        // Determine if there's an already authenticated principal (skip only if truly authenticated)
        var currentAuth = SecurityContextHolder.getContext().getAuthentication();
        boolean alreadyAuthenticated = false;
        if (currentAuth != null) {
            if (currentAuth.isAuthenticated() && !(currentAuth instanceof AnonymousAuthenticationToken)) {
                alreadyAuthenticated = true;
            }
        }

        if (email != null && !alreadyAuthenticated) {
            // load user to check role/verified and validate token against stored user data
            User user = userService.findByEmail(email).orElse(null);
            if (user != null && jwtUtil.validateToken(token, user)) {
                String role = user.getRole() == null ? "USER" : user.getRole();
                SimpleGrantedAuthority auth = new SimpleGrantedAuthority(role.startsWith("ROLE_") ? role : ("ROLE_" + role));
                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(email, null, List.of(auth));
                SecurityContextHolder.getContext().setAuthentication(authentication);
                logger.debug("JwtRequestFilter: authentication set for user {}", email);
            } else {
                logger.debug("JwtRequestFilter: user not found or token invalid for email={}", email);
            }
        }

        chain.doFilter(req, res);
    }
}
