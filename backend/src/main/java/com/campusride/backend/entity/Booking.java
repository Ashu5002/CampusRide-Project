package com.campusride.backend.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonBackReference; 
import com.fasterxml.jackson.annotation.JsonManagedReference; 

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // FIX 1: This field is @JsonManagedReference (Parent side of Booking <-> Ride)
    @ManyToOne(optional = false)
    @JoinColumn(name = "ride_id")
    @JsonManagedReference 
    private Ride ride;

    // FIX 2: This field is @JsonBackReference (Child side of Booking <-> User)
    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    @JsonBackReference 
    private User user;

    private Integer seatsBooked = 1;

    private LocalDateTime bookedAt;

    public Booking() {}

    // =============================
    // GETTERS & SETTERS 
    // =============================

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Ride getRide() { return ride; }
    public void setRide(Ride ride) { this.ride = ride; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Integer getSeatsBooked() { return seatsBooked; }
    public void setSeatsBooked(Integer seatsBooked) { this.seatsBooked = seatsBooked; }

    public LocalDateTime getBookedAt() { return bookedAt; }
    public void setBookedAt(LocalDateTime bookedAt) { this.bookedAt = bookedAt; }
}