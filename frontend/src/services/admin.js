// src/services/admin.js
import api from "./api"; // your existing axios instance (baseURL contains /api)

export function listUsers() {
  return api.get("/admin/users");
}

export function deleteUser(id) {
  return api.delete(`/admin/users/${id}`);
}

export function verifyUser(id) {
  // your backend uses POST /api/admin/verify/{id} per AdminController
  return api.post(`/admin/verify/${id}`);
}

// 🚀 NEW FUNCTION: Deletes a ride by ID
export function deleteRide(id) {
  // Calls DELETE /api/admin/rides/{id}
  return api.delete(`/admin/rides/${id}`);
}

export default {
  listUsers,
  deleteUser,
  verifyUser,
  deleteRide, // <-- EXPORT NEW FUNCTION
};