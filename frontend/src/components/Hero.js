// src/components/Hero.js
import React from "react";
import "../ui.css";

export default function Hero({ imageUrl }) {
  const bg = imageUrl || "/presidency.jpg";
  return (
    <section className="cr-hero" style={{ backgroundImage: `url(${bg})` }}>
      <div className="cr-hero-overlay">
        <h1>Welcome to CampusRide</h1>
        <p className="sub">Connecting students across Presidency College, Bangalore</p>
      </div>
    </section>
  );
}
