package com.campusride.backend.service.impl;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campusride.backend.entity.Booking;
import com.campusride.backend.entity.User;
import com.campusride.backend.repository.BookingRepository;
import com.campusride.backend.service.BookingService;

@Service
@Transactional
public class BookingServiceImpl implements BookingService {

    private final BookingRepository repo;

    public BookingServiceImpl(BookingRepository repo) {
        this.repo = repo;
    }

    @Override
    public Booking save(Booking b) {
        return repo.save(b);
    }

    @Override
    public List<Booking> findAll() {
        return repo.findAll();
    }

    // ❌ REMOVED: @Override public List<Booking> findByUserId(Long userId) { ... }

    @Override
    public Optional<Booking> findById(Long id) {
        return repo.findById(id);
    }

    // ✅ REQUIRED METHOD for BookingController
    @Override
    public List<Booking> findByUser(User user) {
        // This delegates to the repository's JOIN FETCH query
        return repo.findByUser(user);
    }
}