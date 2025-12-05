package com.campusride.backend.service.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.campusride.backend.entity.Booking;
import com.campusride.backend.entity.Ride;
import com.campusride.backend.entity.User;
import com.campusride.backend.repository.BookingRepository;
import com.campusride.backend.repository.RideRepository;
import com.campusride.backend.service.RideService;

@Service
@Transactional
public class RideServiceImpl implements RideService {

    private static final Logger logger = LoggerFactory.getLogger(RideServiceImpl.class);
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ISO_LOCAL_DATE;

    private final RideRepository repo;
    private final BookingRepository bookingRepo;

    // Line 27 (Constructor): This is where the error pointed, but the problem was likely elsewhere in the file.
    public RideServiceImpl(RideRepository repo, BookingRepository bookingRepo) {
        this.repo = repo;
        this.bookingRepo = bookingRepo;
    }

    // ============================
    // 🚀 NEW RIDER CHAT METHOD (Required by RideController.java)
    // ============================
    @Override
    public List<Ride> findRidesByRider(User rider) {
        // Uses the method added to RideRepository.java
        return repo.findByUser(rider);
    }
    
    // ============================
    // BASIC METHODS
    // ============================

    @Override
    public List<Ride> getOpenRides() {
        logger.info("getOpenRides() called");
        List<Ride> all = repo.findAll();
        logger.info("getOpenRides returned {} rows", all.size());
        return all;
    }

    @Override
    public List<Ride> findAll() {
        logger.info("findAll() called");
        return repo.findAll();
    }

    @Override
    public Optional<Ride> findById(Long id) {
        return repo.findById(id);
    }

    @Override
    public long count() {
        return repo.count();
    }

    @Override
    public Ride createRide(Ride ride) {
        logger.info("createRide() -> saving");
        return repo.save(ride);
    }

    // ============================
    // SEARCH METHODS
    // ============================

    @Override
    public List<Ride> searchRides(String from, String to) {
        logger.info("searchRides(from='{}', to='{}')", from, to);

        boolean fromBlank = !StringUtils.hasText(from);
        boolean toBlank = !StringUtils.hasText(to);

        if (fromBlank && toBlank) {
            return repo.findAll();
        }

        return repo.findByFromLocationContainingIgnoreCaseAndToLocationContainingIgnoreCase(
                fromBlank ? "" : from,
                toBlank ? "" : to
        );
    }

    @Override
    public List<Ride> searchRidesByDate(String from, String to, String datePrefix) {
        logger.info("searchRidesByDate({}, {}, {})", from, to, datePrefix);

        if (!StringUtils.hasText(datePrefix)) {
            return searchRides(from, to);
        }

        try {
            LocalDate date = LocalDate.parse(datePrefix, DATE_FMT);
            LocalDateTime start = date.atStartOfDay();
            LocalDateTime end = date.atTime(LocalTime.MAX);

            List<Ride> rides = repo.findByRideDatetimeBetween(start, end);

            // additional from/to filter
            return rides.stream().filter(r -> {
                boolean okFrom = !StringUtils.hasText(from)
                        || (r.getFromLocation() != null && r.getFromLocation().toLowerCase().contains(from.toLowerCase()));
                boolean okTo = !StringUtils.hasText(to)
                        || (r.getToLocation() != null && r.getToLocation().toLowerCase().contains(to.toLowerCase()));
                return okFrom && okTo;
            }).toList();

        } catch (Exception ex) {
            logger.warn("Date parse error: {}", ex.getMessage());
            return searchRides(from, to);
        }
    }

    // ============================
    // BOOKING METHOD
    // ============================

    @Override
    public boolean bookSeat(Long rideId, User user) {
        Ride ride = repo.findById(rideId).orElse(null);
        if (ride == null) {
            throw new RuntimeException("Ride not found");
        }

        Integer seats = ride.getSeats();
        if (seats == null || seats <= 0) {
            return false;
        }

        // decrement seat
        ride.setSeats(seats - 1);
        repo.save(ride);

        // create booking record
        Booking booking = new Booking();
        booking.setRide(ride);
        booking.setUser(user);
        booking.setBookedAt(LocalDateTime.now());
        bookingRepo.save(booking);

        return true;
    }

    // ============================
    // DELETE RIDE WITH AUTHORIZATION
    // ============================

    @Override
    public boolean deleteRide(Long id, User user) {
        Optional<Ride> rideOpt = repo.findById(id);
        if (rideOpt.isEmpty()) {
            logger.warn("Attempt to delete non-existent ride ID: {}", id);
            return false; // Ride not found
        }
        
        Ride ride = rideOpt.get();
        
        // Authorization Check
        boolean isAdmin = user.getRole().equalsIgnoreCase("ADMIN") || user.getRole().equalsIgnoreCase("ROLE_ADMIN");
        boolean isCreator = ride.getUser() != null && ride.getUser().getId().equals(user.getId());

        if (isAdmin || isCreator) {
            logger.info("Deleting ride ID {} by user ID {}", id, user.getId());
            repo.delete(ride);
            return true;
        }
        
        logger.warn("User ID {} is not authorized to delete ride ID {}", user.getId(), id);
        return false; // User is not authorized
    }
}