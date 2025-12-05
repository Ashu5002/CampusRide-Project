// src/components/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import adminService from "../services/admin";
import { Link } from "react-router-dom"; // <-- ADDED IMPORT for internal navigation
import "../styles/AdminDashboard.css";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  async function loadUsers() {
    setLoading(true);
    setError("");
    try {
      const res = await adminService.listUsers();
      
      // ✅ FIX 1: Explicitly check if res.data is an array before setting state.
      const userList = (res.data && Array.isArray(res.data)) ? res.data : [];
      setUsers(userList);
      
    } catch (err) {
      console.error("loadUsers error", err);
      setError(err?.response?.data?.error || err?.message || "Failed to load users");
      setUsers([]); // Crucially, ensure state is an empty array on failure
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadUsers(); }, []);

  async function handleVerify(id) {
    if (!window.confirm("Mark user as verified?")) return;
    setBusyId(id);
    try {
      await adminService.verifyUser(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, verified: true } : u));
    } catch (err) {
      console.error("verify error", err);
      alert("Verify failed: " + (err?.response?.data?.error || err?.message));
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete user id=" + id + " ?")) return;
    setBusyId(id);
    try {
      await adminService.deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
      // You might want to reload all users here if the filter causes display issues: loadUsers();
    } catch (err) {
      console.error("delete error", err);
      // The error message now comes from your Spring Boot controller (409 Conflict/Internal Server Error)
      alert("Delete failed: " + (err?.response?.data?.error || err?.message));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="admin-root">
      <div className="admin-header">
        <h2>Admin — Manage Users</h2>
        <img src={"https://cdn.dribbble.com/userupload/6532489/file/original-56ced4039d821e93d0cfd123c4790f5f.webp?resize=1504x1128&vertical=center"} alt="preview" className="admin-logo" />
      </div>

      {/* 🚀 NEW: Navigation to Ride Management */}
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
        <Link 
            to="/admin/rides" 
            style={{ 
                padding: '10px 15px', 
                backgroundColor: '#333', 
                color: 'white', 
                textDecoration: 'none', 
                borderRadius: '5px' 
            }}
        >
            Go to Ride Management
        </Link>
      </div>

      {loading && <div className="muted">Loading users...</div>}
      {error && <div className="error">{error}</div>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Email</th>
              <th>Name</th>
              <th>Role</th>
              <th>Verified</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {/* ✅ FIX 2: Safely check if 'users' is an array before checking its length or mapping */}
            {Array.isArray(users) && users.length === 0 && !loading ? (
              <tr><td colSpan="6">No users found.</td></tr>
            ) : (Array.isArray(users) ? users : []).map(u => ( // Final, ultra-safe check for rendering
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.email}</td>
                <td>{u.name || "-"}</td>
                <td>{u.role || "-"}</td>
                <td>{u.verified ? "Yes" : "No"}</td>
                <td>
                  <button disabled={busyId===u.id} onClick={() => handleVerify(u.id)} className="btn small">
                    {u.verified ? "Verified" : "Verify"}
                  </button>
                  <button disabled={busyId===u.id} onClick={() => handleDelete(u.id)} className="btn small danger">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}