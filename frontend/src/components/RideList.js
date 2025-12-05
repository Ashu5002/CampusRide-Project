// src/components/RideList.js - FINAL VISIBILITY AND LOGIC FIX
import React, { useMemo } from "react";

/**
 * RideList — PRESENTATIONAL only.
 * - Accepts `rides` prop (array), `onBookClick` callback, 
 * `onChatClick` callback (for riders), and 
 * OPTIONAL `onDeleteClick` callback for admin use.
 * - 🚀 NEW PROP: currentUserId (for hiding the Book button from the creator)
 */
export default function RideList({ rides: incoming = [], onBookClick, onChatClick, onDeleteClick, currentUserId }) {
    // normalize incoming shape to array
    const rides = useMemo(() => {
        if (!incoming) return [];
        if (Array.isArray(incoming)) return incoming;
        const candidates = ["data", "content", "result", "rides", "items", "body"];
        for (const k of candidates) {
            if (Array.isArray(incoming[k])) return incoming[k];
        }
        if (incoming.payload && Array.isArray(incoming.payload.data)) return incoming.payload.data;
        const firstArray = Object.values(incoming).find(v => Array.isArray(v));
        return firstArray || [];
    }, [incoming]);

    // Defensive UI when empty
    if (!rides || rides.length === 0) {
        // We assume the Home page has a dark background and My Offers has a light background based on the caller
        const textColor = onBookClick ? "#fff" : "#333";
        return <div style={{ color: textColor }}>No rides available. (0)</div>;
    }

    function formatFare(r) {
        const raw = r.fare ?? r.price ?? r.fareAmount ?? r.fare_amount ?? r.price_amount ?? null;
        if (raw === null || raw === undefined) return "Price N/A";
        const n = Number(raw);
        if (Number.isNaN(n)) return "Price N/A";
        return `₹${n.toFixed(2)}`;
    }

    function formatTime(r) {
        const dt = r.rideDatetime ?? r.ride_datetime ?? r.time ?? r.datetime ?? r.date ?? null;
        if (!dt) return "-";
        try {
            const d = new Date(dt);
            if (!isNaN(d.getTime())) return d.toLocaleString();
            return String(dt);
        } catch (e) {
            return String(dt);
        }
    }

    return (
        <div>
            {/* Conditional header color based on page context (Home: white text, My Offers: dark text) */}
            <h2 style={{ color: onBookClick ? "#fff" : "#333" }}>Available Rides ({rides.length})</h2>
            <div className="ride-grid">
                {rides.map((r, idx) => {
                    const id = r.id ?? r._id ?? `${r.fromLocation ?? r.from}-${r.toLocation ?? r.to}-${idx}`;
                    const title = r.title ?? `${r.fromLocation ?? r.from ?? "From"} → ${r.toLocation ?? r.to ?? "To"}`;
                    const from = r.fromLocation ?? r.from ?? "-";
                    const to = r.toLocation ?? r.to ?? "-";
                    const time = formatTime(r);
                    const fareText = formatFare(r);
                    
                    const availableSeats = r.seatsAvailable ?? r.capacity ?? null;
                    
                    // Get the ID of the user who created the ride
                    const creatorId = r.user?.id; 
                    // Determine if the current logged-in user is the creator (Use String comparison for ID consistency)
                    const isCreator = currentUserId && (String(currentUserId) === String(creatorId));

                    const riderInfo = r.user?.name 
                                     ?? r.riderName 
                                     ?? r.driverName 
                                     ?? "Community Rider";
                    
                    const bookingCount = r.bookings ? r.bookings.length : 0; 

                    // Conditional styling based on page context
                    const isHomePage = !!onBookClick;
                    const textColor = isHomePage ? "#fff" : "#333";
                    const subtitleColor = isHomePage ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)";


                    return (
                        <div 
                            key={id} 
                            className="card" 
                            // Set background based on context (Dark for Home, White for My Offers)
                            style={{ padding: 16, marginBottom: 16, borderLeft: '5px solid #28a745', backgroundColor: isHomePage ? '#2a2a2a' : '#FFFFFF', boxShadow: isHomePage ? 'none' : '0 2px 4px rgba(0,0,0,0.1)' }}
                        >
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h4 style={{ margin: 0, color: textColor }}>{title}</h4>
                                {availableSeats && (
                                    <span style={{ color: '#28a745', fontWeight: 'bold', fontSize: '1.1em' }}>
                                        {availableSeats} Seat{availableSeats > 1 ? 's' : ''} Left
                                    </span>
                                )}
                            </div>

                            <div style={{ marginTop: 6, color: textColor }}>
                                📍 **{from}** → **{to}**
                            </div>
                            
                            <div style={{ marginTop: 6, color: subtitleColor, fontSize: '0.95em' }}>
                                🕒 {time} • 💰 {fareText}
                            </div>
                            
                            <div style={{ marginTop: 6, color: subtitleColor, fontSize: '0.85em' }}>
                                👤 Offered by: {riderInfo} 
                            </div>
                            
                            {/* Booking Status Display */}
                            {bookingCount > 0 && (
                                <div style={{ marginTop: 8, color: isHomePage ? '#007bff' : '#4a007c', fontWeight: 'bold', fontSize: '0.9em' }}>
                                    ✅ {bookingCount} Passenger{bookingCount > 1 ? 's' : ''} Booked
                                </div>
                            )}

                            <div style={{ marginTop: 12, borderTop: isHomePage ? '1px solid #333' : '1px solid #ddd', paddingTop: '10px' }}>
                                
                                {/* 1. CHAT BUTTON (Visible ONLY on My Offers page AND if the user is the creator and there's a booking) */}
                                {onChatClick && isCreator && bookingCount > 0 && (
                                    <button 
                                        className="btn btn-chat" 
                                        onClick={() => onChatClick(r)}
                                        style={{ background: '#007bff', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px' }}
                                    >
                                        Chat ({bookingCount})
                                    </button>
                                )}

                                {/* 2. BOOK BUTTON (Visible ONLY on Home page AND if the user is NOT the creator) */}
                                {onBookClick && !isCreator && (
                                    <button 
                                        className="btn" 
                                        onClick={() => {
                                            if (window.confirm(`Book this ride: ${title}?`)) {
                                                onBookClick(r);
                                            }
                                        }}
                                        style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px' }}
                                    >
                                        Book Ride
                                    </button>
                                )}
                                
                                {/* 3. DELETE BUTTON (Optional: Visible if prop exists AND the user is the creator) */}
                                {onDeleteClick && isCreator && (
                                    <button 
                                        className="btn danger" 
                                        onClick={() => {
                                            if (window.confirm("Are you sure you want to delete this ride? This action cannot be undone.")) {
                                                onDeleteClick(r.id);
                                            }
                                        }} 
                                        style={{ marginLeft: '10px', background: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px' }}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}