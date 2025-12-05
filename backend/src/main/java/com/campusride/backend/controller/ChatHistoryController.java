package com.campusride.backend.controller;

import com.campusride.backend.entity.ChatMessage;
import com.campusride.backend.repository.ChatMessageRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat") // The URL prefix is /api/chat
public class ChatHistoryController {

    private final ChatMessageRepository chatMessageRepository;

    public ChatHistoryController(ChatMessageRepository chatMessageRepository) {
        this.chatMessageRepository = chatMessageRepository;
    }

    // 💡 ENDPOINT: GET /api/chat/history/{rideId}
    @GetMapping("/history/{rideId}")
    @PreAuthorize("isAuthenticated()") // Ensure only authenticated users can access
    public List<ChatMessage> getChatHistory(@PathVariable String rideId) {
        // Use the custom repository method to fetch messages ordered by time
        return chatMessageRepository.findByRideIdOrderByTimestampAsc(rideId);
    }
}