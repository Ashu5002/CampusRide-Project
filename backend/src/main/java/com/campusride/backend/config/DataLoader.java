package com.campusride.backend.config;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.campusride.backend.entity.Ride;
import com.campusride.backend.entity.User;
import com.campusride.backend.repository.RideRepository;
import com.campusride.backend.repository.UserRepository;

@Component
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RideRepository rideRepository;

    public DataLoader(UserRepository userRepository, RideRepository rideRepository) {
        this.userRepository = userRepository;
        this.rideRepository = rideRepository;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {

        // ============================
        // 1) CREATE ADMIN USER
        // ============================
        String adminEmail = "admin@gmail.com";
        User admin = userRepository.findByEmail(adminEmail).orElse(null);

        if (admin == null) {
            admin = new User();
            admin.setName("Super Admin");
            admin.setEmail(adminEmail);
            admin.setPasswordHash("admin123");  // PLAIN PASSWORD
            admin.setRole("ROLE_ADMIN");
            admin.setVerified(true);
            userRepository.save(admin);
            System.out.println("ADMIN CREATED → Email: admin@gmail.com | Password: admin123");
        } else {
            System.out.println("ADMIN EXISTS → " + adminEmail);
        }

        // ============================
        // 2) CREATE NORMAL SEED USER
        // ============================
        String email = "seeduser@example.com";
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            user = new User();
            user.setName("Seed User");
            user.setEmail(email);
            user.setPasswordHash("seed-password");  // PLAIN PASSWORD
            user.setRole("USER");
            user.setVerified(false); // Admin must verify manually
            userRepository.save(user);
            System.out.println("SEED USER CREATED → seeduser@example.com / seed-password");
        }

        // ============================
        // 3) SEED RIDES ONLY IF TABLE EMPTY
        // ============================
        if (rideRepository.count() > 0) {
            System.out.println("Rides exist, skipping ride seeding.");
            return;
        }

        Ride r1 = new Ride();
        r1.setUser(user);
        r1.setFromLocation("Main Gate");
        r1.setToLocation("Library");
        r1.setRideDatetime(LocalDateTime.of(2025, 11, 17, 8, 30));
        r1.setSeats(3);
        r1.setFare(new BigDecimal("50.00"));
        r1.setStatus("OPEN");
        rideRepository.save(r1);

        Ride r2 = new Ride();
        r2.setUser(user);
        r2.setFromLocation("Hostel A");
        r2.setToLocation("Cafeteria");
        r2.setRideDatetime(LocalDateTime.of(2025, 11, 17, 12, 15));
        r2.setSeats(2);
        r2.setFare(new BigDecimal("30.00"));
        r2.setStatus("OPEN");
        rideRepository.save(r2);

        Ride r3 = new Ride();
        r3.setUser(user);
        r3.setFromLocation("Academics");
        r3.setToLocation("Bus Stop");
        r3.setRideDatetime(LocalDateTime.of(2025, 11, 18, 18, 0));
        r3.setSeats(4);
        r3.setFare(new BigDecimal("25.50"));
        r3.setStatus("OPEN");
        rideRepository.save(r3);

        System.out.println("DEFAULT RIDES SEEDED.");
    }
}
