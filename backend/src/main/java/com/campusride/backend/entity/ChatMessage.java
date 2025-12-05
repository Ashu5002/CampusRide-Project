package com.campusride.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "chat_messages")
public class ChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, name = "ride_id")
    private String rideId;

    @Column(nullable = false, name = "sender_id")
    private String senderId;

    @Column(nullable = false, name = "sender_name")
    private String senderName;

    @Lob
    @Column(nullable = false)
    private String content;

    @Column(nullable = false, name = "timestamp")
    private LocalDateTime timestamp;

    // --- Constructors ---

    public ChatMessage() {
        this.timestamp = LocalDateTime.now(); // Default timestamp on creation
    }

    // --- Getters and Setters (Required by JPA/Controller) ---

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRideId() {
        return rideId;
    }

    public void setRideId(String rideId) {
        this.rideId = rideId;
    }

    public String getSenderId() {
        return senderId;
    }

    public void setSenderId(String senderId) {
        this.senderId = senderId;
    }

    public String getSenderName() {
        return senderName;
    }

    public void setSenderName(String senderName) {
        this.senderName = senderName;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    // 🚀 FIX: The missing setter
    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
}