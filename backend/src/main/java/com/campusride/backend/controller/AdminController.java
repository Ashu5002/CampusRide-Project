package com.campusride.backend.controller;

import java.security.Principal;
import java.util.List;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus; // ADDED IMPORT

import com.campusride.backend.entity.User;
import com.campusride.backend.repository.UserRepository;
import com.campusride.backend.repository.RideRepository; // ADDED IMPORT

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepo;
    private final RideRepository rideRepo; // ADDED REPO

    public AdminController(UserRepository userRepo, RideRepository rideRepo) {
        this.userRepo = userRepo;
        this.rideRepo = rideRepo;
    }

    // Check if current user is admin
    private boolean isAdmin(Principal principal) {
        if (principal == null) return false;
        User u = userRepo.findByEmail(principal.getName()).orElse(null);
        if (u == null) return false;
        return u.getRole().equalsIgnoreCase("ROLE_ADMIN") || u.getRole().equalsIgnoreCase("ADMIN");
    }

    // List all users (admin only)
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(Principal principal) {
        if (!isAdmin(principal))
            return ResponseEntity.status(403).body(Map.of("error", "Admin only"));

        List<User> list = userRepo.findAll();
        list.forEach(u -> u.setPasswordHash(null));
        return ResponseEntity.ok(list);
    }

    // Verify a user
    @PostMapping("/verify/{id}")
    public ResponseEntity<?> verifyUser(@PathVariable Long id, Principal principal) {
        if (!isAdmin(principal))
            return ResponseEntity.status(403).body(Map.of("error", "Admin only"));

        return userRepo.findById(id)
            .map(user -> {
                user.setVerified(true);
                userRepo.save(user);
                user.setPasswordHash(null);
                return ResponseEntity.ok(Map.of("message", "User verified", "user", user));
            })
            .orElseGet(() -> ResponseEntity.status(404).body(Map.of("error", "User not found")));
    }
    
    // --- Delete a user (admin only) ---
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id, Principal principal) {
        if (!isAdmin(principal))
            return ResponseEntity.status(403).body(Map.of("error", "Admin only"));

        return userRepo.findById(id)
            .map(user -> {
                try {
                    userRepo.delete(user);
                    return ResponseEntity.ok(Map.of("message", "User deleted successfully!"));
                } catch (DataIntegrityViolationException e) {
                    return ResponseEntity.status(409).body(Map.of("error", "Cannot delete user. User has associated rides or data that must be removed first."));
                } catch (Exception e) {
                    return ResponseEntity.status(500).body(Map.of("error", "An unexpected server error occurred during deletion."));
                }
            })
            .orElseGet(() -> ResponseEntity.status(404).body(Map.of("error", "User not found")));
    }

    // 🚀 NEW ENDPOINT: Delete a ride (admin only)
    // Mapped to: DELETE /api/admin/rides/{id}
    @DeleteMapping("/rides/{id}")
    public ResponseEntity<?> deleteRide(@PathVariable Long id, Principal principal) {
        if (!isAdmin(principal))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Admin only"));

        return rideRepo.findById(id)
            .map(ride -> {
                try {
                    rideRepo.delete(ride);
                    return ResponseEntity.ok(Map.of("message", "Ride ID " + id + " deleted successfully!"));
                } catch (DataIntegrityViolationException e) {
                    // This handles cases where bookings still reference the ride.
                    return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "Cannot delete ride. It has active bookings. Delete bookings first or configure cascading deletes in entity."));
                } catch (Exception e) {
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "An unexpected error occurred during ride deletion."));
                }
            })
            .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Ride not found")));
    }
}