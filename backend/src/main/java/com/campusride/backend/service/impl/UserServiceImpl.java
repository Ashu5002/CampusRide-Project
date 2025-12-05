package com.campusride.backend.service.impl;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.campusride.backend.entity.User;
import com.campusride.backend.repository.UserRepository;
import com.campusride.backend.service.UserService;

@Service
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ---- Basic CRUD ----
    @Override
    public List<User> findAll() {
        return userRepository.findAll();
    }

    @Override
    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }

    @Override
    public User save(User u) {
        return userRepository.save(u);
    }

    // ---- Email lookup ----
    @Override
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    // ---- Registration ----
    @Override
    public User register(String name, String email, String password) {
        if (userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email already registered: " + email);
        }

        User u = new User();
        u.setName(name);
        u.setEmail(email);
        u.setRole("USER");
        u.setVerified(false);

        // ALWAYS hash new registrations
        u.setPasswordHash(passwordEncoder.encode(password));

        return userRepository.save(u);
    }

    // ---- Authentication ----
    @Override
    public User authenticate(String email, String rawPassword) {
        Optional<User> opt = userRepository.findByEmail(email);
        if (opt.isEmpty()) return null;

        User u = opt.get();
        String stored = u.getPasswordHash();

        boolean matches;

        // bcrypt pattern
        if (stored != null && stored.startsWith("$2")) {
            try {
                matches = passwordEncoder.matches(rawPassword, stored);
            } catch (Exception e) {
                matches = false;
            }
        } else {
            // plain text fallback for admin123 or legacy data
            matches = rawPassword.equals(stored);
        }

        return matches ? u : null;
    }
}
