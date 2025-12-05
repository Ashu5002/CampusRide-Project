package com.campusride.backend.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.campusride.backend.entity.Ride;
import com.campusride.backend.entity.User;

public interface RideRepository extends JpaRepository<Ride, Long> {

    // Case-insensitive contains search for from/to
    List<Ride> findByFromLocationContainingIgnoreCaseAndToLocationContainingIgnoreCase(String from, String to);

    // Find rides on a particular day (between start and end LocalDateTime)
    List<Ride> findByRideDatetimeBetween(LocalDateTime start, LocalDateTime end);

    // NEW METHOD: Find all rides created by a specific User (the rider)
    List<Ride> findByUser(User user); 
}