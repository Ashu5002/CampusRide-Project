package com.campusride.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // The prefix for all application-destinations (messages sent by clients)
        config.setApplicationDestinationPrefixes("/app");
        
        // The prefix for destinations handled by the broker (messages sent to clients)
        // Clients subscribe to topics prefixed with /topic or /queue
        config.enableSimpleBroker("/topic", "/queue");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // This is the WebSocket endpoint the client will connect to
        // .withSockJS() is a fallback for browsers that don't support WebSockets
        registry.addEndpoint("/ws").setAllowedOriginPatterns("*").withSockJS();
    }
}