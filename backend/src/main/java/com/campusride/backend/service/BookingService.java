// src/main/java/com/campusride/backend/service/BookingService.java (INTERFACE)

package com.campusride.backend.service;

import java.util.List;
import java.util.Optional;

import com.campusride.backend.entity.Booking;
import com.campusride.backend.entity.User;

public interface BookingService {
    Booking save(Booking b);
    List<Booking> findAll();
    // ❌ REMOVE: List<Booking> findByUserId(Long userId); // DELETE THIS LINE
    Optional<Booking> findById(Long id);
    
    // KEEP: This is the method used by the controller after the login fix
    List<Booking> findByUser(User user);
}