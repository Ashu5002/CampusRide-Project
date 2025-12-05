// frontend/src/components/Bookings.js - FINAL UPDATED CODE
import React, { useEffect, useState } from "react";
import api from "../services/api"; // Assuming this handles Axios or fetch
import MyChatModal from "./MyChatModal"; // 🚀 NEW: Import the Chat Modal

// NOTE: You need the BookingController.java endpoint /api/bookings/my-trips to return the 
// nested ride object (b.ride) for this component to display the route.

export default function Bookings({ user }) {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [chatBooking, setChatBooking] = useState(null); // 🚀 NEW: State for chat modal

    // --- User Data for Chat Modal ---
    const RIDER_ID = user?.id || 'NO_USER_ID';
    const RIDER_NAME = user?.name || 'Passenger';
    
    useEffect(() => {
        if (!user?.id) return; 
        const controller = new AbortController();
        const signal = controller.signal;

        async function fetchBookings() {
            setLoading(true);
            setError(null);
            setBookings([]);

            const endpoint = `/bookings/my-trips`; 
            
            try {
                const res = await api.get(endpoint, { signal });
                // We assume the backend returns the full list of Booking objects with nested Ride/User data
                const bookingList = (res.data && Array.isArray(res.data)) ? res.data : [];
                setBookings(bookingList);
                
            } catch (err) {
                if (signal.aborted) return;
                console.error("Bookings fetch error:", err);
                const errMsg = err?.response?.data?.error || err?.message || "Unknown error fetching bookings";
                setError(`Failed to load: ${errMsg}`);
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        }
        fetchBookings();
        return () => { controller.abort(); };
    }, [user]);

    // 🚀 NEW: Chat handler function
    const handleChatClick = (booking) => {
        // Set the chatBooking state using the nested ride details
        if (booking.ride) {
            setChatBooking({
                rideId: booking.ride.id, 
                fromLocation: booking.ride.fromLocation,
                toLocation: booking.ride.toLocation
            });
        }
    };
    
    const closeChat = () => setChatBooking(null);

    // --- Render Logic ---
    const BASE_STYLE = { color: '#333', padding: '10px' };
    
    if (!user) return <div style={BASE_STYLE}>Please login to see your bookings.</div>;
    if (loading) return <div className="card" style={BASE_STYLE}><h3>Your Bookings</h3><p>Loading...</p></div>;
    if (error) return <div className="card" style={BASE_STYLE}><h3>Your Bookings</h3><p style={{color:'red'}}>{error}</p></div>;

    return (
        <div className="card" style={{ padding: '20px', backgroundColor: '#f9f9f9', color: '#333' }}>
            <h3>Your Bookings ({bookings.length})</h3>
            {bookings.length === 0 ? (
                <p>No bookings yet.</p>
            ) : (
                <ul style={{ listStyleType: 'none', padding: 0 }}>
                    {bookings.map(b => (
                        <li key={b.id} style={{ borderBottom: '1px solid #ccc', padding: '15px 0' }}>
                            
                            <p>Booking ID: <strong>#{b.id}</strong></p>
                            
                            {b.ride ? (
                                <>
                                    <p style={{ margin: '5px 0' }}>
                                        Ride: 
                                        <strong> {b.ride.fromLocation ?? 'Source Unknown'}</strong> → 
                                        <strong> {b.ride.toLocation ?? 'Destination Unknown'}</strong>
                                    </p>
                                    <p style={{ margin: '5px 0' }}>Date: 
                                        <strong> {b.ride.rideDatetime ? new Date(b.ride.rideDatetime).toLocaleString() : 'Date N/A'}</strong>
                                    </p>
                                    <p style={{ margin: '5px 0' }}>Seats Booked: <strong>{b.seatsBooked ?? '—'}</strong></p>
                                    
                                    {/* 🚀 NEW: Chat Button in Bookings List */}
                                    <button 
                                        onClick={() => handleChatClick(b)}
                                        style={{ marginTop: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' }}
                                    >
                                        Chat with Rider
                                    </button>
                                </>
                            ) : (
                                <p>Ride details not available.</p> 
                            )}
                        </li>
                    ))}
                </ul>
            )}
            
            {/* 🚀 NEW: The Chat Modal rendered when chatBooking is set */}
            <MyChatModal 
                chatBooking={chatBooking}
                userId={RIDER_ID}
                userName={RIDER_NAME}
                onClose={closeChat}
            />
        </div>
    );
}