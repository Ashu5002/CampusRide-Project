package com.campusride.backend.controller;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;

import com.campusride.backend.entity.Ride;
import com.campusride.backend.repository.RideRepository;

@RestController
@RequestMapping("/api/debug")
public class DebugController {

    private final RideRepository rideRepo;

    public DebugController(RideRepository rideRepo) {
        this.rideRepo = rideRepo;
    }

    // Simple DTO to avoid lazy-loading / serialization issues
    public static class RideDto {
        public Long id;
        public String fromLocation;
        public String toLocation;
        public String rideDatetime;
        public Integer seats;
        public String fare;

        public RideDto(Ride r) {
            this.id = r.getId();
            this.fromLocation = r.getFromLocation();
            this.toLocation = r.getToLocation();
            this.rideDatetime = r.getRideDatetime() == null ? null : r.getRideDatetime().toString();
            this.seats = r.getSeats();
            this.fare = r.getFare() == null ? null : r.getFare().toString();
        }
    }

    @GetMapping("/rides")
    public List<RideDto> getAllRidesRaw() {
        List<Ride> all = rideRepo.findAll();
        System.out.println("DEBUG: rideRepo.findAll() size = " + (all == null ? "null" : all.size()));
        all.forEach(r -> System.out.println("DEBUG RIDE: " + r));
        return all.stream().map(RideDto::new).collect(Collectors.toList());
    }

    @GetMapping("/rides/count")
    public long getCount() {
        long cnt = rideRepo.count();
        System.out.println("DEBUG: rideRepo.count() = " + cnt);
        return cnt;
    }

    /**
     * Small whoami debug endpoint to check authentication principal.
     * Example: GET /api/debug/whoami
     */
    @GetMapping("/whoami")
    public ResponseEntity<?> whoami(Principal principal) {
        if (principal == null) {
            return ResponseEntity.ok(Map.of("principal", null));
        }
        return ResponseEntity.ok(Map.of("principal", principal.getName()));
    }
}
