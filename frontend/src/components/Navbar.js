// src/components/Navbar.js
import React from "react";
import { Link } from "react-router-dom";
import "../ui.css";

export default function Navbar({ user, onLogout }) {
    // Check if user object exists and has data
    const isLoggedIn = !!user;

    return (
        <header className="cr-nav">
            <div className="cr-nav-inner">
                <div className="cr-brand">
                    <Link to="/" className="cr-brand-link">CampusRide</Link>
                </div>

                <nav className="cr-links">
                    <Link to="/">Home</Link>
                    
                    {/* Authenticated User Links */}
                    {isLoggedIn && <Link to="/create-ride">Create Ride</Link>}
                    
                    {/* Navigation for Rider/Passenger */}
                    {isLoggedIn && <Link to="/my-offers">My Offers</Link>} 
                    {isLoggedIn && <Link to="/bookings">My Bookings</Link>}
                    
                    {/* Admin Link */}
                    {isLoggedIn && user.role && user.role.toString().trim().toUpperCase() === "ADMIN" && (
                        <Link to="/admin">Admin</Link>
                    )}

                    {/* Authentication/Profile Info */}
                    {!isLoggedIn && <Link to="/login">Login</Link>}
                    {!isLoggedIn && <Link to="/register">Register</Link>}
                    
                    {isLoggedIn && <span className="cr-user">Hi, {user.name || 'User'}</span>}
                    {isLoggedIn && <button className="cr-logout" onClick={onLogout}>Logout</button>}
                </nav>
            </div>
        </header>
    );
}