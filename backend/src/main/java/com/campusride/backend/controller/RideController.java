package com.campusride.backend.controller;

import java.security.Principal;
import java.util.List;
import java.math.BigDecimal;
import java.util.Map;
import java.util.Collections; // Required for Collections.emptyList()

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.dao.DataIntegrityViolationException;

import com.campusride.backend.entity.Ride;
import com.campusride.backend.entity.User;
import com.campusride.backend.payload.RideRequest;
import com.campusride.backend.service.RideService;
import com.campusride.backend.service.UserService;

@RestController
@RequestMapping("/api/rides")
public class RideController {

    private final RideService rideService;
    private final UserService userService;

    public RideController(RideService rideService, UserService userService) {
        this.rideService = rideService;
        this.userService = userService;
    }

    // ============================
    // GET /api/rides/my-offers (Rider's offers for chat access)
    // ============================
    @GetMapping("/my-offers")
    public ResponseEntity<List<Ride>> getRiderOffers(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Collections.emptyList());
        }

        String email = principal.getName();
        User rider = userService.findByEmail(email).orElse(null);

        if (rider == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Collections.emptyList());
        }

        try {
            List<Ride> offeredRides = rideService.findRidesByRider(rider);
            return ResponseEntity.ok(offeredRides);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.emptyList());
        }
    }

    // POST /api/rides/{id}/book
    @PostMapping("/{id}/book")
    public ResponseEntity<?> bookRide(@PathVariable Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("error", "Authentication required"));
        }

        String email = principal.getName();
        User user = userService.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("error", "User not found"));
        }

        try {
            // NOTE: The service layer (RideServiceImpl) handles seat deduction and booking creation.
            boolean success = rideService.bookSeat(id, user);

            if (!success) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(java.util.Map.of("error", "No seats available"));
            }

            // Return success status (The frontend will need to fetch the Booking ID separately)
            return ResponseEntity.ok(java.util.Map.of("message", "Booked successfully."));
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(java.util.Map.of("error", "Unable to book ride", "detail", ex.getMessage()));
        }
    }

    // ============================
    // GET /api/rides (Search/List All)
    // ============================
    @GetMapping
    public ResponseEntity<List<Ride>> getAll(
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) String date) {

        try { 
            if ((from == null || from.isBlank()) &&
                (to == null || to.isBlank()) &&
                (date == null || date.isBlank())) {

                List<Ride> all = rideService.findAll();
                System.out.println("DEBUG: Returning ALL rides = " + (all == null ? 0 : all.size()));
                return ResponseEntity.ok(all);
            }

            if (date != null && !date.isBlank()) {
                return ResponseEntity.ok(rideService.searchRidesByDate(from, to, date));
            }

            return ResponseEntity.ok(rideService.searchRides(from, to));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null); 
        }
    }

    // ============================
    // GET /api/rides/{id}, POST /api/rides, DELETE /api/rides/{id} (Remaining methods unchanged)
    // ============================
    @GetMapping("/{id}")
    public ResponseEntity<Ride> getRide(@PathVariable Long id) {
        return rideService.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createRide(
            @Valid @RequestBody RideRequest req,
            Principal principal) {
        try {
            Ride r = new Ride();

            r.setFromLocation(req.getFromLocation());
            r.setToLocation(req.getToLocation());

            if (req.getRideDatetime() != null) {
                r.setRideDatetime(req.getRideDatetime());
            }

            r.setSeats(req.getSeats());

            if (req.getFare() != null) {
                r.setFare(BigDecimal.valueOf(req.getFare()));
            } else {
                r.setFare(null);
            }

            if (principal != null) {
                String email = principal.getName();
                User u = userService.findByEmail(email).orElse(null);
                if (u != null) r.setUser(u);
            }

            Ride saved = rideService.createRide(r);
            System.out.println("DEBUG: RideController.createRide() saved id=" + saved.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);

        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(java.util.Map.of("error", "Unable to create ride", "detail", ex.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRide(@PathVariable Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Authentication required."));
        }

        User currentUser = userService.findByEmail(principal.getName()).orElse(null);
        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "User not found."));
        }

        try {
            boolean deleted = rideService.deleteRide(id, currentUser);

            if (deleted) {
                return ResponseEntity.ok(Map.of("message", "Ride ID " + id + " deleted successfully."));
            } else {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Cannot delete ride. It may not exist or you are not the owner/admin."));
            }
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "Cannot delete ride. It has active bookings or related data."));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "An unexpected error occurred during ride deletion."));
        }
    }
}