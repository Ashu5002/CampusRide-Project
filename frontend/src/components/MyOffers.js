// src/components/MyOffers.js - FINAL THEME RESTORATION
import React, { useState, useEffect } from 'react';
import RideList from './RideList'; 
import MyChatModal from './MyChatModal';
import { getAuthToken } from '../services/auth'; 
import { getCurrentUser } from '../services/auth';
import { getRiderOffers } from '../services/ride'; 

// --- Get Current Authenticated User Data ---
const currentUser = getCurrentUser() || {};
// Assuming the user object correctly contains the name field now ("love")
const RIDER_ID = currentUser.id || 'NO_USER_ID';
const RIDER_NAME = currentUser.name || 'Rider';

// 🛑 IMPORTANT: Use the dark background color (#1a1a1a) for the content area
const DARK_BG_STYLE = {
    backgroundColor: '#1a1a1a', 
    padding: '20px', 
    borderRadius: '8px', 
    marginTop: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
};



export default function MyOffers() {
    const [offeredRides, setOfferedRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [chatBooking, setChatBooking] = useState(null); 

    useEffect(() => {
        async function loadOffers() {
            setLoading(true);
            try {
                const token = getAuthToken(); 
                if (!token) {
                    setError("Authentication required. Please log in.");
                    setLoading(false);
                    return;
                }
                
                const data = await getRiderOffers(); 
                setOfferedRides(data);
            } catch (err) {
                console.error("Failed to load rider offers:", err);
                setError(`Failed to load your offered rides: ${err.message || 'Check server connection and authorization.'}`);
            } finally {
                setLoading(false);
            }
        }
        loadOffers();
    }, []);

    const handleChatClick = (ride) => {
        setChatBooking({
            rideId: ride.id, 
            fromLocation: ride.fromLocation,
            toLocation: ride.toLocation
        });
    };
    
    const closeChat = () => {
        setChatBooking(null);
    };


    // --- 3. Render Logic ---
    if (loading) {
        // 🚀 FIX: Ensure loading text is visible (assuming the page wrapper background is light)
        return <div className="page-content" style={{ color: '#333' }}>Loading your offers...</div>;
    }
    if (error) {
        return <div className="page-content" style={{ color: '#ffb3b3' }}>Error: {error}</div>;
    }
    
    return (
        // This is the main root of the component (outside the dark box)
        <div className="my-offers-root" style={{ padding: '0 20px' }}>
            
            {/* 🚀 FIX: Change color back to white for visibility on dark background */}
            <h1 style={{ color: '#fff' }}>My Offered Rides</h1>
            <p style={{ color: 'rgba(255,255,255,0.7)' }}>View your posted rides and chat with booked passengers.</p>

            {/* 🚀 FIX: Wrap content in a container with the dark background style */}
            <div style={DARK_BG_STYLE}>
                {offeredRides.length === 0 ? (
                    <div style={{ color: '#fff' }}>You have not offered any rides yet.</div>
                ) : (
                    <RideList 
                        rides={offeredRides} 
                        onBookClick={null} 
                        onChatClick={handleChatClick} 
                    />
                )}
            </div>
            
            {/* The Chat Modal */}
            <MyChatModal 
                chatBooking={chatBooking}
                userId={RIDER_ID}
                userName={RIDER_NAME}
                onClose={closeChat}
            />
        </div>
    );
}