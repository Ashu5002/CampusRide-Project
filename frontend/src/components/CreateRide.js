// src/pages/CreateRide.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api"; // axios instance

export default function CreateRide() {
  const navigate = useNavigate();

  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [rideDatetime, setRideDatetime] = useState(""); // "yyyy-MM-ddTHH:mm"
  const [seats, setSeats] = useState(1);
  const [fare, setFare] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Basic validation
    if (!fromLocation || !toLocation || !rideDatetime) {
      setError("Please fill From, To, and Date/Time.");
      return;
    }

    /**
     * Browser datetime-local gives this:
     *   "2025-11-23T08:30"
     * Spring LocalDateTime requires:
     *   "2025-11-23T08:30:00"
     */
    const isoDateTime =
      rideDatetime.length === 16 ? rideDatetime + ":00" : rideDatetime;

    const payload = {
      fromLocation,
      toLocation,
      rideDatetime: isoDateTime,
      seats: Number(seats),
      fare: fare ? Number(fare) : null,
    };

    try {
      setLoading(true);

      const res = await api.post("/rides", payload);
      console.log("Create ride response:", res);

      navigate("/"); // go back to Home
    } catch (err) {
      console.error("Create ride failed:", err);

      if (err.response && err.response.data) {
        setError(
          err.response.data.message ||
            JSON.stringify(err.response.data, null, 2)
        );
      } else {
        setError("Failed to create ride. Check console/network.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: 20 }}>
      <h2>Create Ride</h2>

      {error && (
        <div style={{ color: "red", marginBottom: 10, fontWeight: "bold" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
        <input
          placeholder="From Location"
          value={fromLocation}
          onChange={(e) => setFromLocation(e.target.value)}
        />

        <input
          placeholder="To Location"
          value={toLocation}
          onChange={(e) => setToLocation(e.target.value)}
        />

        <input
          type="datetime-local"
          value={rideDatetime}
          onChange={(e) => setRideDatetime(e.target.value)}
        />

        <input
          type="number"
          min="1"
          value={seats}
          onChange={(e) => setSeats(e.target.value)}
          placeholder="Seats"
        />

        <input
          type="number"
          step="0.01"
          placeholder="Fare (optional)"
          value={fare}
          onChange={(e) => setFare(e.target.value)}
        />

        <div style={{ display: "flex", gap: 10 }}>
          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Ride"}
          </button>

          <button type="button" onClick={() => navigate("/")}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
