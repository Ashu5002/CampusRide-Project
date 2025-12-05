// src/components/GlobalAlertListener.js

import React, { useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { getAuthToken, getCurrentUser } from '../services/auth'; 

const WEBSOCKET_URL = 'http://localhost:8080/ws'; 
const ALERT_TOPIC = '/topic/alerts';

export default function GlobalAlertListener() {
    const stompClientRef = useRef(null);
    const currentUser = getCurrentUser(); // Get user object from local storage

    // NOTE: This effect runs once when the component mounts.
    useEffect(() => {
        // Stop if user is not logged in or ID is unavailable
        if (!currentUser || !currentUser.id) {
            console.log("Global listener skipping: User not logged in.");
            if (stompClientRef.current) stompClientRef.current.deactivate();
            return;
        }

        const token = getAuthToken();
        if (!token) return;

        const client = new Client({
            webSocketFactory: () => new SockJS(WEBSOCKET_URL),
            connectHeaders: {
                'Authorization': `Bearer ${token}`,
            },
            reconnectDelay: 5000,
            onStompError: (frame) => {
                console.error('Alert Broker Error: ' + frame.headers['message']);
            },
            onConnect: () => {
                console.log('Global Alert Listener Connected!');

                // 🚀 SUBSCRIPTION: Subscribe to the public alerts topic
                client.subscribe(ALERT_TOPIC, (message) => {
                    const alertData = JSON.parse(message.body);
                    
                    // 🛑 CRITICAL CHECK: We only want alerts if the sender ID is NOT the current user ID
                    if (alertData.type === 'NEW_MESSAGE' && 
                        String(alertData.senderId) !== String(currentUser.id)) 
                    {
                        // Show browser alert for the new message
                        window.alert(`🔔 NEW MESSAGE from ${alertData.senderName} on Ride ${alertData.rideId}!`);
                    }
                });
            },
        });

        client.activate();
        stompClientRef.current = client;

        // Cleanup: Disconnect when the component unmounts
        return () => {
            if (stompClientRef.current) {
                stompClientRef.current.deactivate();
            }
        };
    }, [currentUser?.id]); // Dependency on user ID ensures restart on login/logout

    // This component renders nothing visually
    return null; 
}