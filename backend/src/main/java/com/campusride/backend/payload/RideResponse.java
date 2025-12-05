package com.campusride.backend.payload;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class RideResponse {

    private Long id;
    private String fromLocation;
    private String toLocation;
    private LocalDateTime rideDatetime;
    private Integer seats;
    private BigDecimal fare;
    private String status;
    private Long userId;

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

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
}
