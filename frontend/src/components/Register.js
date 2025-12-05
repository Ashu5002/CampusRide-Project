// src/components/Register.js
import React, { useEffect, useState } from "react";
import { registerUser } from "../services/auth"; 
import { Link } from "react-router-dom"; 
import "../styles/AuthStyles.css"; 
import "../styles/RegisterStyles.css"; 

export default function Register({ onRegister }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  // Custom useEffect hook to handle the floating label animation logic
  useEffect(() => {
    // This looks for the 'field' class applied to the label wrapper
    const fields = document.querySelectorAll(".field");
    fields.forEach((el) => {
      const input = el.querySelector("input");
      if (!input) return;
      
      const onInput = () => {
        // Adds 'has-value' class which triggers the floating label via CSS
        if (input.value) el.classList.add("has-value");
        else el.classList.remove("has-value");
      };
      
      // Initial check for autofill/initial value
      onInput(); 
      
      input.addEventListener("input", onInput);
      return () => input.removeEventListener("input", onInput);
    });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);

    if (!name.trim()) { setMsg({ type: "err", text: "Enter your name." }); return; }
    if (!email.includes("@")) { setMsg({ type: "err", text: "Enter a valid email." }); return; }
    if (password.length < 6) { setMsg({ type: "err", text: "Password must be at least 6 characters." }); return; }
    if (password !== confirm) { setMsg({ type: "err", text: "Passwords do not match." }); return; }

    setLoading(true);
    try {
      const user = await registerUser(name.trim(), email.trim(), password);
      if (!user) {
        setMsg({ type: "err", text: "No response from server." });
        setLoading(false);
        return;
      }
      setMsg({ type: "ok", text: "Registration successful — redirecting..." });
      onRegister?.(user);
    } catch (err) {
      const serverMsg = err?.response?.data?.error || err?.message || "Registration failed";
      setMsg({ type: "err", text: serverMsg });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    // auth-wrap centers the entire content vertically/horizontally
    <div className="auth-wrap">
      {/* auth-card provides the max-width and glass surface */}
      <div className="auth-card register-card" role="region" aria-label="Register form">
        
        {/* Crest and Stamp VFS elements (styles in RegisterStyles.css) */}
        <div className="crest" aria-hidden="true">
          <div className="crest-shield" />
          <div className="crest-star">✦</div>
        </div>
        <div className="stamp" aria-hidden="true">VERIFIED</div>

        <div style={{ zIndex: 2 }}>
          <h2 className="brand">CampusRide</h2>
          <p className="subtitle">Create your account and start sharing rides safely.</p>

          <form className="auth-form" onSubmit={submit} noValidate>
            
            {/* Input 1: Name */}
            <label className="field reg-field">
              <input
                className="auth-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder=" "
                autoComplete="name"
                aria-label="Full name"
                required
              />
              <span className="floating-label">Full name</span>
            </label>

            {/* Input 2: Email */}
            <label className="field reg-field">
              <input
                className="auth-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder=" "
                autoComplete="email"
                aria-label="Email"
                required
              />
              <span className="floating-label">Email</span>
            </label>

            {/* Input 3: Password */}
            <label className="field reg-field">
              <input
                className="auth-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder=" "
                autoComplete="new-password"
                aria-label="Password"
                required
              />
              <span className="floating-label">Password</span>
            </label>

            {/* Input 4: Confirm Password */}
            <label className="field reg-field">
              <input
                className="auth-input"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder=" "
                autoComplete="new-password"
                aria-label="Confirm password"
                required
              />
              <span className="floating-label">Confirm Password</span>
            </label>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: '10px' }}>
              
              {/* Show Password Checkbox */}
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                <label style={{ cursor: "pointer", display: "inline-flex", gap: 8, alignItems: "center" }}>
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      const inputs = document.querySelectorAll(".auth-input[type='password']");
                      inputs.forEach((i) => (i.type = e.target.checked ? "text" : "password"));
                    }}
                  />
                  Show password
                </label>
              </div>

              {/* Already have an account link */}
              <Link className="auth-link" to="/login" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: 13 }}>
                Already have an account?
              </Link>
            </div>

            {msg && (
              <div className={`auth-msg ${msg.type === "err" ? "err" : "ok"}`} role="alert">
                {typeof msg.text === "string" ? msg.text : JSON.stringify(msg.text)}
              </div>
            )}

            {/* Submit Button */}
            <button className="auth-btn" type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create account"}
            </button>
          </form>

          <div className="auth-footer">
            <small>Or continue with</small>
            <div className="socials">
              <button className="icon-btn" title="Google">G</button>
              <button className="icon-btn" title="GitHub">GH</button>
            </div>
          </div>
        </div>
      </div>
      {/* Vfx orb is usually a background visual element */}
      <div className="vfx-orb" aria-hidden="true" />
    </div>
  );
}