package com.campusride.backend.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query; 
import com.campusride.backend.entity.Booking;
import com.campusride.backend.entity.User;
import com.campusride.backend.entity.Ride; 

public interface BookingRepository extends JpaRepository<Booking, Long> {
    // ... other methods ...
    
    // THE CRUCIAL LINE: 
    @Query("SELECT b FROM Booking b JOIN FETCH b.ride WHERE b.user = :user")
    List<Booking> findByUser(User user); 
}