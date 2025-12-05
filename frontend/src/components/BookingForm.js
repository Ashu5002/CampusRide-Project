import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadUsers() {
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Load users error:", err.response?.data || err.message);
      setError("You must be an Admin to access this page.");
      setLoading(false);
    }
  }

  async function verifyUser(id) {
    try {
      await api.post(`/admin/verify/${id}`);
      alert("User verified!");
      loadUsers();
    } catch (err) {
      console.error("Verify error:", err.response?.data || err.message);
      alert("Failed to verify user.");
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  if (loading) return <div style={{ padding: 20 }}>Loading…</div>;
  if (error) return <div style={{ padding: 20, color: "red" }}>{error}</div>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Admin Dashboard</h2>
      <p>Verify new users & manage accounts.</p>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: "20px",
          border: "1px solid #ccc",
        }}
      >
        <thead>
          <tr style={{ background: "#f0f0f0" }}>
            <th style={th}>ID</th>
            <th style={th}>Name</th>
            <th style={th}>Email</th>
            <th style={th}>Role</th>
            <th style={th}>Verified</th>
            <th style={th}>Action</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td style={td}>{u.id}</td>
              <td style={td}>{u.name}</td>
              <td style={td}>{u.email}</td>
              <td style={td}>{u.role}</td>
              <td style={td}>{u.verified ? "Yes" : "No"}</td>
              <td style={td}>
                {!u.verified ? (
                  <button
                    onClick={() => verifyUser(u.id)}
                    style={verifyBtn}
                  >
                    Verify
                  </button>
                ) : (
                  <span style={{ color: "gray" }}>✓ Verified</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const th = {
  border: "1px solid #ccc",
  padding: "10px",
  textAlign: "left"
};

const td = {
  border: "1px solid #ccc",
  padding: "10px"
};

const verifyBtn = {
  padding: "6px 14px",
  background: "green",
  color: "white",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer"
};
