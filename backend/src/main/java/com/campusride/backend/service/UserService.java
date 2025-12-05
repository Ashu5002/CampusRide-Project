package com.campusride.backend.service;

import java.util.List;
import java.util.Optional;

import com.campusride.backend.entity.User;

public interface UserService {

    // Basic CRUD
    List<User> findAll();
    Optional<User> findById(Long id);
    User save(User u);

    // Find by email (used by controllers/services)
    Optional<User> findByEmail(String email);

    // Registration & authentication helpers used by AuthController
    /**
     * Register a new user with name/email/password.
     * Implementation should hash the password before saving.
     * Returns the created User (with passwordHash set).
     */
    User register(String name, String email, String password);

    /**
     * Authenticate user by email and raw password. Return the User if credentials match,
     * otherwise return null.
     */
    User authenticate(String email, String rawPassword);
}
