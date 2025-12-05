package com.campusride.backend.service;

import java.util.List;
import java.util.Optional;

import com.campusride.backend.entity.Ride;
import com.campusride.backend.entity.User;

// Must be an interface, not a class with @Service
public interface RideService {

    List<Ride> findAll();
    List<Ride> getOpenRides();
    Ride createRide(Ride ride);
    Optional<Ride> findById(Long id);
    long count();
    List<Ride> searchRides(String from, String to);
    List<Ride> searchRidesByDate(String from, String to, String date);
    boolean bookSeat(Long rideId, User user);
    
    // NEW METHOD: Fetch rides posted by a specific user (the rider)
    List<Ride> findRidesByRider(User rider);


    // NEW: Delete ride by ID, with authorization check
    /**
     * Attempts to delete a ride, verifying that the provided user is either 
     * the ride creator or an administrator.
     * @param id The ID of the ride to delete.
     * @param user The authenticated user attempting the deletion.
     * @return true if the ride was successfully deleted, false otherwise (e.g., unauthorized or not found).
     */
    boolean deleteRide(Long id, User user);
}