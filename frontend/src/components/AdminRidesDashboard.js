// src/components/AdminRidesDashboard.js

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom"; 
import RideList from "./RideList";
import adminService from "../services/admin"; 
import rideService from "../services/ride"; // Assuming a service for listRides
import "../styles/AdminDashboard.css"; 

export default function AdminRidesDashboard() {
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    async function loadRides() {
        setLoading(true);
        setError(null);
        try {
            // Fetch ALL available rides for admin review
            // The rideService.listRides() function now returns the clean array directly.
            const rideArray = await rideService.listRides(); 
            
            // ✅ FIX: Set state directly to the array (rideArray)
            setRides(rideArray); 
            
        } catch (err) {
            console.error("Failed to load rides:", err);
            setError("Failed to load available rides.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadRides();
    }, []);

    const handleDeleteRide = async (id) => {
        if (!window.confirm("CONFIRM: Permanently delete ride ID=" + id + "? This cannot be undone.")) return;
        
        try {
            // Calls DELETE /api/admin/rides/{id}
            await adminService.deleteRide(id); 
            
            // On success, update the local state to remove the ride
            setRides(prevRides => prevRides.filter(r => r.id !== id)); 
            alert("Ride deleted successfully!");

        } catch (err) {
            console.error("Ride deletion failed:", err);
            const msg = err?.response?.data?.error || "Deletion failed: Check console for details.";
            alert(msg);
        }
    };
    
    return (
        <div className="admin-root">
            <div className="admin-header">
                <h2>Admin — Manage Rides</h2>
            </div>
            
            {/* Navigation back to User Management */}
            <div style={{ marginBottom: '20px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
                <Link 
                    to="/admin" 
                    style={{ 
                        padding: '10px 15px', 
                        backgroundColor: '#333', 
                        color: 'white', 
                        textDecoration: 'none', 
                        borderRadius: '5px' 
                    }}
                >
                    &larr; Back to User Management
                </Link>
            </div>

            {loading && <div className="muted">Loading rides...</div>}
            {error && <div className="error">{error}</div>}

            {!loading && !error && (
                <RideList 
                    rides={rides} 
                    onBookClick={null} 
                    onDeleteClick={handleDeleteRide} 
                />
            )}
        </div>
    );
}