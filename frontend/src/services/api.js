// src/services/api.js
import axios from "axios";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  // 🚀 FINAL FIX: Set withCredentials to true to ensure cross-origin cookies/headers are sent, 
  // which stabilizes JWT flow in local development environments (3000 to 8080).
  withCredentials: true, 
});

// --- Request interceptor: attach token if present ---
api.interceptors.request.use((req) => {
  try {
    const raw = localStorage.getItem("cr_user");
    if (!raw) return req;

    let user;
    try {
      user = JSON.parse(raw);
    } catch (e) {
      console.warn("api.interceptors: invalid cr_user JSON", e);
      return req;
    }

    const token = user?.token || user?.accessToken || user?.access_token || null;
    if (!token) return req;

    // Ensure token is prefixed with 'Bearer '
    const finalToken = 
        typeof token === "string" && token.toLowerCase().startsWith("bearer ")
        ? token 
        : `Bearer ${token}`; 

    req.headers = req.headers || {};
    req.headers.Authorization = finalToken;

    // Debug output (remove in production)
    console.debug("[api] attach Authorization header for", req.method, req.url);

    return req;
  } catch (err) {
    console.error("api.interceptors error (proceeding without Authorization):", err);
    return req;
  }
}, (error) => Promise.reject(error));

// --- Response interceptor: logging ---
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log useful debug info
    console.error("[api] response error:", {
      message: error.message,
      config: error.config && { url: error.config.url, method: error.config.method },
      status: error.response?.status,
      data: error.response?.data,
      headers: error.response?.headers,
    });

    return Promise.reject(error);
  }
);

export default api;