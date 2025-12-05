package com.campusride.backend.repository;

import com.campusride.backend.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    /**
     * Finds all messages associated with a specific ride, ordered by timestamp.
     */
    List<ChatMessage> findByRideIdOrderByTimestampAsc(String rideId);
}