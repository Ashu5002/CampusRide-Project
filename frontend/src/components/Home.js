// src/components/Home.js - FINAL CLEANUP AND DARK THEME INTEGRATION
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/HomeStyles.css";
import MyChatModal from "./MyChatModal";
import { getCurrentUser } from "../services/auth"; 

import {
  listRides, 
  searchRides,
  createRide,
  bookRide
} from "../services/ride";

import RideList from "./RideList";

// Get actual user data from storage
const currentUser = getCurrentUser();
const CURRENT_USER_ID = currentUser?.id || "LOGGED_IN_USER_001"; 
const CURRENT_USER_NAME = currentUser?.name || "Campus User";

export default function Home() {
  const navigate = useNavigate();

  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState(null);
  const [chatBooking, setChatBooking] = useState(null); 

  // search fields and create modal state (omitted for brevity)
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [cFrom, setCFrom] = useState("");
  const [cTo, setCTo] = useState("");
  const [cDate, setCDate] = useState("");
  const [cTime, setCTime] = useState("08:30");
  const [cSeats, setCSeats] = useState(1);
  const [cFare, setCFare] = useState("");


  async function loadRides() {
    // ... (omitted loadRides logic)
    setError(null);
    setLoading(true);
    try {
      const data = await listRides(); 
      setRides(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("loadRides:", err);
      setError("Failed to load rides.");
      setRides([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRides();
  }, []);

  // Build ISO datetime string (omitted for brevity)
  function buildISODateTime(d, t) {
    if (!d) return null;
    const time = t && t.length ? t : "08:00";
    return `${d}T${time}:00`;
  }

  // handle search (omitted for brevity)
  const handleSearch = async (e) => {
    e?.preventDefault?.();
    setSearchLoading(true);
    setError(null);
    try {
      if (!from.trim() && !to.trim()) {
        await loadRides();
        return;
      }
      const res = await searchRides(from.trim(), to.trim(), date || null);
      setRides(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("searchRides error:", err);
      setError("Search failed.");
      setRides([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // create ride using modal form (omitted for brevity)
  const handleCreateSubmit = async (e) => {
    // ... (omitted createSubmit logic)
    e?.preventDefault?.();
    if (!cFrom.trim() || !cTo.trim() || !cDate) {
      alert("Please fill From, To and Date.");
      return;
    }

    const payload = {
      fromLocation: cFrom.trim(),
      toLocation: cTo.trim(),
      rideDatetime: buildISODateTime(cDate, cTime),
      seats: Number(cSeats) || 1,
      fare: cFare ? Number(cFare) : null
    };

    try {
      await createRide(payload);
      setShowCreate(false);
      setCFrom(""); setCTo(""); setCDate(""); setCTime("08:30"); setCSeats(1); setCFare("");
      await loadRides();
      alert("Ride created and list refreshed.");
    } catch (err) {
      console.error("createRide error:", err);
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        alert("You must be logged in to create a ride. Redirecting to login...");
        navigate("/login");
        return;
      }
      const msg = err?.response?.data?.error || err?.message || "Create failed";
      alert(msg);
    }
  };

  // Book handler (omitted for brevity)
  const handleBookClick = async (ride) => {
    // ... (omitted bookClick logic)
    const id = ride?.id ?? ride?._id;
    if (!id) {
      alert("Ride ID missing");
      return;
    }

    if (!window.confirm(`Book this ride: ${ride.fromLocation ?? ride.from} → ${ride.toLocation ?? ride.to}?`)) return;

    try {
      await bookRide(id);
      alert("Booking successful! Opening chat...");
      setChatBooking({
        rideId: id, 
        fromLocation: ride.fromLocation ?? ride.from,
        toLocation: ride.toLocation ?? ride.to
      });
      await loadRides(); 
    } catch (err) {
      console.error("bookRide error:", err);
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        alert("You must be logged in to book a ride.");
        navigate("/login");
        return;
      }
      if (status === 400 || status === 409) {
        const msg = err?.response?.data?.error || err?.message || "Booking failed (e.g., already booked or self-booking)";
        alert(msg);
        return;
      }
      const msg = err?.response?.data?.error || err?.message || "Booking failed";
      alert(msg);
    }
  };
  
  // 💡 NEW: Function to close the chat modal
  const closeChat = () => {
    setChatBooking(null);
  }

  return (
    <div className="home-root">
      {/* 🛑 DELETED SECTION: Remove the entire header block including Hero/Ride Sharing text */}
      
      <main className="main-wrap" style={{ marginTop: '20px' }}>
        <div className="find-rides-card" style={{ backgroundColor: '#1a1a1a', padding: '20px', borderRadius: '12px' }}>
          <div className="card-left">
            <h2 style={{ color: '#fff' }}>Find Rides</h2>

            <form onSubmit={handleSearch} className="search-form">
              <div className="fields">
                <input className="field" placeholder="From" value={from} onChange={(e) => setFrom(e.target.value)} style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
                <input className="field" placeholder="To" value={to} onChange={(e) => setTo(e.target.value)} style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
                <input className="field date" type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
              </div>

              <div className="controls">
                <button type="submit" className="btn btn-ghost" disabled={searchLoading} style={{ color: '#fff' }}>
                  {searchLoading ? "Searching..." : "Search"}
                </button>
                <button type="button" className="btn btn-muted" onClick={() => setShowCreate(true)} style={{ color: '#fff', background: '#555' }}>
                  Create Ride
                </button>
              </div>
            </form>
          </div>

          <div className="card-right">
            {loading ? (
              <div style={{ color: "#fff" }}>Loading...</div>
            ) : error ? (
              <div style={{ color: "#ffb3b3" }}>{error}</div>
            ) : rides.length === 0 ? (
              <div style={{ color: "#fff" }}>No rides available.</div>
            ) : (
              <RideList 
                rides={rides} 
                onBookClick={handleBookClick} 
                currentUserId={CURRENT_USER_ID} 
            />
            )}
          </div>
        </div>
      </main>

      {/* Create modal (unchanged) */}
      {showCreate && (
        <div style={{
          position: "fixed", inset: 0, display: "flex", alignItems: "center",
          justifyContent: "center", background: "rgba(0,0,0,0.8)", zIndex: 9999, padding: 20 // Darker overlay
        }}>
          <div style={{
            width: 520, background: "#1a1a1a", padding: 20, // Dark background
            borderRadius: 12, boxShadow: "0 30px 80px rgba(0,0,0,0.7)"
          }}>
            <h3 style={{ color: "#fff", marginTop: 0 }}>Create a Ride</h3>

            <form onSubmit={handleCreateSubmit} style={{ display: "grid", gap: 10 }}>
              <input className="field" placeholder="From" value={cFrom} onChange={e => setCFrom(e.target.value)} style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
              <input className="field" placeholder="To" value={cTo} onChange={e => setCTo(e.target.value)} style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />

              <div style={{ display: "flex", gap: 10 }}>
                <input className="field" type="date" value={cDate} onChange={e => setCDate(e.target.value)} style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
                <input className="field" type="time" value={cTime} onChange={e => setCTime(e.target.value)} style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <input className="field" type="number" min="1" value={cSeats} onChange={e => setCSeats(e.target.value)} placeholder="Seats" style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
                <input className="field" type="number" min="0" value={cFare} onChange={e => setCFare(e.target.value)} placeholder="Fare (₹)" style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowCreate(false)} style={{ color: '#fff' }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* 💡 NEW: Chat Modal */}
      <MyChatModal 
        chatBooking={chatBooking}
        userId={CURRENT_USER_ID} // Pass the logged-in user's ID
        userName={CURRENT_USER_NAME} // Pass the logged-in user's name
        onClose={closeChat}
      />
    </div>
  );
}