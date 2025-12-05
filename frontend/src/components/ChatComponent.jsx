// src/components/ChatComponent.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

// 🛑 FINAL FIX: Use '../services/auth' - This path is now correct.
import { getAuthToken } from '../services/auth'; 

// IMPORTANT: Replace with your actual server IP/port if running externally
const WEBSOCKET_URL = 'http://localhost:8080/ws'; 
const API_BASE_URL = 'http://localhost:8080/api'; // For fetching history

function ChatComponent({ rideId, userId, userName }) {
    const [stompClient, setStompClient] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isConnected, setIsConnected] = useState(false); // New state for connection status
    const messagesEndRef = useRef(null);

    // Function to scroll to the latest message
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // --- Connection Setup ---
    useEffect(() => {
        // Assume getAuthToken is implemented and returns the current JWT
        const token = getAuthToken();
        if (!token) {
            console.error("Authentication token is missing. Cannot initialize chat.");
            return;
        }

        // 1. Fetch historical messages when component mounts
        const fetchHistory = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/chat/history/${rideId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });
                
                if (!response.ok) {
                    console.warn(`History fetch failed with status: ${response.status}. Check JWT/CORS.`);
                    throw new Error(`Failed to fetch history: ${response.status} ${response.statusText}`);
                }

                const history = await response.json();
                setMessages(history);
            } catch (error) {
                console.error("Failed to fetch chat history:", error);
            }
        };

        fetchHistory();

        // 2. STOMP Client Setup
        const client = new Client({
            brokerURL: WEBSOCKET_URL,
            webSocketFactory: () => new SockJS(WEBSOCKET_URL),
            
            connectHeaders: {
                'Authorization': `Bearer ${token}`,
            },
            
            onConnect: () => {
                console.log('STOMP Connected!');
                setIsConnected(true); // Set connected status

                // 3. Subscribe to the ride's topic to receive new messages
                client.subscribe(`/topic/rides/${rideId}`, (message) => {
                    const receivedMessage = JSON.parse(message.body);
                    setMessages(prevMessages => {
                        if (!prevMessages.some(m => m.id === receivedMessage.id)) {
                             return [...prevMessages, receivedMessage];
                        }
                        return prevMessages;
                    });
                });
            },
            onStompError: (frame) => {
                console.error('Broker reported error: ' + frame.headers['message']);
                console.error('Additional details: ' + frame.body);
                setIsConnected(false); // Set disconnected status
            },
            reconnectDelay: 5000,
            
            onWebSocketClose: () => setIsConnected(false),
            onDisconnect: () => setIsConnected(false),
        });

        client.activate();
        setStompClient(client);

        // Cleanup: Disconnect when the component unmounts
        return () => {
            if (client) {
                client.deactivate();
            }
        };
    }, [rideId]); // Re-run only if rideId changes

    // Scroll whenever messages are updated
    useEffect(scrollToBottom, [messages]);

    // --- Message Sending Logic ---
    const sendMessage = (e) => {
        e.preventDefault();
        
        // Only attempt to send if connected and message is not just whitespace
        if (inputMessage.trim() && stompClient && stompClient.active && isConnected) {
            const chatMessage = {
                content: inputMessage.trim(),
                senderName: userName,
                senderId: userId,
                rideId: rideId, 
            };

            stompClient.publish({
                destination: `/app/chat/${rideId}`,
                body: JSON.stringify(chatMessage),
            });

            setInputMessage('');
        }
    };

    return (
        <div className="chat-window" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Connection Status Indicator */}
            <div style={{ padding: '5px 10px', fontSize: '0.8em', color: isConnected ? '#28a745' : '#ffc107', textAlign: 'center', borderBottom: '1px solid #333' }}>
                {isConnected ? 'Live Chat Connected' : 'Connecting...'}
            </div>

            <div className="messages-container" style={{ flexGrow: 1, overflowY: 'auto', padding: '10px' }}>
                {messages.length === 0 && !isConnected && (
                     <p style={{ color: '#aaa', textAlign: 'center', marginTop: '50px' }}>
                         Loading chat history or waiting for connection...
                     </p>
                )}
                {messages.map((msg, index) => (
                    <div 
                        key={msg.id || index} 
                        className={msg.senderId === userId ? 'message-right' : 'message-left'}
                        // 🚀 FIX 1: Ensure message container text is visible
                        style={{ color: 'white' }} 
                    >
                        <strong className="sender-name">
                            {msg.senderId === userId ? 'You' : msg.senderName}
                        </strong>
                        <p 
                           className="message-content"
                           // 🚀 FIX 2: Ensure paragraph content is visible
                           style={{ color: 'white' }} 
                        >
                            {msg.content}
                        </p>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={sendMessage} className="message-input-form" style={{ padding: '10px', borderTop: '1px solid #333' }}>
                <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder={isConnected ? "Type your message..." : "Waiting to connect..."}
                    // 🚀 FIX 3: Disabled only if NOT connected (allows typing cursor entry)
                    disabled={!isConnected} 
                    style={{ flexGrow: 1, padding: '8px', borderRadius: '4px', border: '1px solid #555', background: '#333', color: 'white' }}
                />
                <button 
                    type="submit" 
                    // 🚀 FIX 4: Disabled if NOT connected OR if input is empty after trimming.
                    disabled={!isConnected || inputMessage.trim().length === 0}
                    style={{ marginLeft: '10px', padding: '8px 15px', borderRadius: '4px', background: isConnected ? '#28a745' : '#6c757d', color: 'white' }}
                >
                    Send
                </button>
            </form>
        </div>
    );
}

export default ChatComponent;