package com.campusride.backend.controller;

import com.campusride.backend.entity.ChatMessage;
import com.campusride.backend.repository.ChatMessageRepository;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.stereotype.Controller;

import java.time.LocalDateTime;
import java.util.Map; // Import Map

@Controller
public class ChatController {

    private final SimpMessageSendingOperations messagingTemplate;
    private final ChatMessageRepository chatMessageRepository; 

    public ChatController(SimpMessageSendingOperations messagingTemplate, ChatMessageRepository chatMessageRepository) {
        this.messagingTemplate = messagingTemplate;
        this.chatMessageRepository = chatMessageRepository;
    }

    // Client sends message to /app/chat/{rideId}
    @MessageMapping("/chat/{rideId}")
    public void sendMessage(
            @DestinationVariable String rideId,
            @Payload ChatMessage chatMessage,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        // 1. Set the server-side timestamp and rideId
        chatMessage.setTimestamp(LocalDateTime.now());
        chatMessage.setRideId(rideId); 

        // 2. **PERSISTENCE**: Save the message to the database
        ChatMessage savedMessage = chatMessageRepository.save(chatMessage);

        // 3. Broadcast to the ride room (for live chat window updates)
        // Clients subscribe to /topic/rides/{rideId}
        messagingTemplate.convertAndSend("/topic/rides/" + rideId, savedMessage);
        
        // 🚀 NEW ALERT LOGIC: Broadcast notification data to /topic/alerts
        // The sender/receiver can subscribe to this topic globally to show an alert.
        
        messagingTemplate.convertAndSend("/topic/alerts", 
            Map.of(
                "type", "NEW_MESSAGE",
                "rideId", rideId, 
                "senderId", savedMessage.getSenderId(),
                "senderName", savedMessage.getSenderName()
            ));
    }
}