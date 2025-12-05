package com.campusride.backend.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference; 
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set; 

@Entity
@Table(name = "rides")
public class Ride {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "from_location")
    private String fromLocation;

    @Column(name = "to_location")
    private String toLocation;

    @Column(name = "ride_datetime")
    private LocalDateTime rideDatetime;

    private Integer seats;

    private BigDecimal fare;

    private String status;

    // 🚀 FIX 1 (LAZY/EAGER): EAGER loading prevents the Hibernate proxy crash.
    // 🚀 FIX 2 (JSON): @JsonManagedReference ensures the User data is included.
    @ManyToOne(fetch = FetchType.EAGER) 
    @JoinColumn(name = "user_id")
    @JsonManagedReference 
    private User user; 

    // This is the child side of the Ride <-> Booking relationship.
    @OneToMany(mappedBy = "ride", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonBackReference 
    private Set<Booking> bookings = new HashSet<>(); 


    // Constructors
    public Ride() {}

    // =============================
    // GETTERS & SETTERS 
    // =============================
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFromLocation() { return fromLocation; }
    public void setFromLocation(String fromLocation) { this.fromLocation = fromLocation; }
    public String getToLocation() { return toLocation; }
    public void setToLocation(String toLocation) { this.toLocation = toLocation; }
    public LocalDateTime getRideDatetime() { return rideDatetime; }
    public void setRideDatetime(LocalDateTime rideDatetime) { this.rideDatetime = rideDatetime; }
    public Integer getSeats() { return seats; }
    public void setSeats(Integer seats) { this.seats = seats; }
    public BigDecimal getFare() { return fare; }
    public void setFare(BigDecimal fare) { this.fare = fare; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public User getUser() { return user; } 
    public void setUser(User user) { this.user = user; }
    
    public Set<Booking> getBookings() { return bookings; } 
    public void setBookings(Set<Booking> bookings) { this.bookings = bookings; }
}