// src/App.js - FINAL UPDATED CODE
import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Home from "./components/Home";
import Login from "./components/Login";
import Register from "./components/Register";
import AdminDashboard from "./components/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import MyOffers from "./components/MyOffers"; 
import GlobalAlertListener from "./components/GlobalAlertListener"; // 🚀 NEW IMPORT

import CreateRide from "./components/CreateRide";
import Bookings from "./components/Bookings"; 
import AdminRidesDashboard from "./components/AdminRidesDashboard"; 

import { getCurrentUser, logout } from "./services/auth";
import "./ui.css";

function App() {
  const [user, setUser] = useState(getCurrentUser());

  const onLogin = (u) => {
    // normalize role to uppercase for consistent checks across the app
    const normalizedUser = u ? { ...u, role: u.role ? u.role.toString().toUpperCase() : undefined } : null;
    setUser(normalizedUser);

    if (normalizedUser?.role === "ADMIN") {
      window.location.href = "/admin";
    } else {
      window.location.href = "/";
    }
  };

  const onRegister = (u) => {
    const normalizedUser = u ? { ...u, role: u.role ? u.role.toString().toUpperCase() : undefined } : null;
    setUser(normalizedUser);
    window.location.href = "/";
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    window.location.href = "/";
  };

  const presidencyPhoto = "/presidency.jpg";

  return (
    <BrowserRouter>
        {/* 🚀 NEW: Place the listener here, active globally */}
        <GlobalAlertListener /> 

      <Navbar user={user} onLogout={handleLogout} />
      <Hero imageUrl={presidencyPhoto} />
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Protected route for creating a ride */}
        <Route
          path="/create-ride"
          element={
            <ProtectedRoute requireUser={true}>
              <CreateRide />
            </ProtectedRoute>
          }
        />
        
        {/* NEW ROUTE: My Offered Rides for the Rider/Creator */}
        <Route
          path="/my-offers"
          element={
            <ProtectedRoute requireUser={true}>
              <MyOffers />
            </ProtectedRoute>
          }
        />
        
        {/* Pass the user object to the Bookings component */}
        <Route
          path="/bookings"
          element={
            <ProtectedRoute requireUser={true}>
              <Bookings user={user} />
            </ProtectedRoute>
          }
        />

        <Route path="/login" element={<Login onLogin={onLogin} />} />
        <Route path="/register" element={<Register onRegister={onRegister} />} />
        
        {/* Admin Dashboard - User Management (main admin path) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin={true}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        
        {/* Admin Dashboard - Ride Management */}
        <Route
          path="/admin/rides"
          element={
            <ProtectedRoute requireAdmin={true}>
              <AdminRidesDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;