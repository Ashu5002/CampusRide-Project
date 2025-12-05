// src/components/MyChatModal.js
import React from 'react';
import ChatComponent from './ChatComponent'; // You must create this file!

const ModalStyle = {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: 1000,
    boxShadow: '0 4px 12px rgba(0,0,0,0.6)',
    borderRadius: '12px',
    overflow: 'hidden',
    width: '350px',
    maxHeight: '500px',
    display: 'flex',
    flexDirection: 'column',
    background: '#1a1a1a', // Dark background for the modal
};

function MyChatModal({ chatBooking, userId, userName, onClose }) {
    if (!chatBooking || !chatBooking.rideId) return null; // Ensure we have a ride to chat about
    
    // Extract the specific rideId to pass to the ChatComponent
    const rideId = chatBooking.rideId; 

    return (
        <div style={ModalStyle}>
            <div style={{ backgroundColor: '#28a745', color: 'white', padding: '10px 15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ margin: 0, fontSize: '1em' }}>Chat: {chatBooking.fromLocation} → {chatBooking.toLocation}</h4>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.5em', cursor: 'pointer', lineHeight: '1' }}>
                    &times;
                </button>
            </div>
            
            {/* The actual Chat functionality component */}
            <ChatComponent
                rideId={rideId}
                userId={userId}
                userName={userName}
            />
        </div>
    );
}

// **Remember: Always give me the copy paste code.**
export default MyChatModal;