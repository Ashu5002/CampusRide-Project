// src/components/Login.js
import React, { useState } from "react";
import { loginUser } from "../services/auth";
import "../styles/Login.css";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await loginUser(email, password);
      if (!user) {
        alert("Login failed: no response from server");
        return;
      }
      onLogin?.(user);
      alert("Login successful");
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || "Login failed";
      alert(msg);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-hero-overlay">
      <div className="login-center-wrap">
        <div className="login-card" role="region" aria-label="Login form">
          <div className="card-top">
            <h1 className="brand">CampusRide</h1>
            <p className="subtitle">Connect with classmates. Share rides safely.</p>
          </div>

          <form className="login-form" onSubmit={submit} noValidate>
            <label className="field">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder=" "
                className="input"
                aria-label="Email"
                autoComplete="username"
              />
              <span className="floating-label">Email</span>
            </label>

            <label className="field">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder=" "
                className="input"
                aria-label="Password"
                autoComplete="current-password"
              />
              <span className="floating-label">Password</span>
            </label>

            <div className="form-row">
              <button className="btn primary" type="submit" disabled={loading}>
                {loading ? "Logging in..." : "Login"}
              </button>
              <a className="link-muted" href="/register">Create account</a>
            </div>
          </form>

          <div className="card-footer">
            <small>Or login with</small>
            <div className="socials">
              <button className="icon-btn" aria-label="Google" title="Google (not wired)">
                G
              </button>
              <button className="icon-btn" aria-label="GitHub" title="GitHub (not wired)">
                GH
              </button>
            </div>
          </div>
        </div>

        {/* Decorative CSS-only shimmer / particle elements */}
        <div className="vfx-shine" aria-hidden="true" />
        <div className="vfx-particles" aria-hidden="true" />
      </div>
    </div>
  );
}
