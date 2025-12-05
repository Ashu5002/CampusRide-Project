// src/services/auth.js
import api from "./api";

const USER_KEY = "cr_user";

function saveUserObject(userObj) {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(userObj));
  } catch (err) {
    console.error("Failed to save user to localStorage", err);
  }
}

/**
 * Register a new user.
 * Accepts either (name, email, password) or a single object { name, email, password }.
 */
export async function registerUser(nameOrPayload, email, password) {
  let payload;
  if (typeof nameOrPayload === "object" && nameOrPayload !== null && !email && !password) {
    payload = {
      name: nameOrPayload.name || `${nameOrPayload.first || ""} ${nameOrPayload.last || ""}`.trim(),
      email: nameOrPayload.email || "",
      password: nameOrPayload.password || ""
    };
  } else {
    payload = { name: nameOrPayload, email, password };
  }

  payload = {
    name: typeof payload.name === "string" ? payload.name.trim() : payload.name,
    email: typeof payload.email === "string" ? payload.email.trim() : payload.email,
    password: payload.password
  };

  console.debug("registerUser payload:", payload);

  try {
    // <-- FIXED: use "/auth/register" because api.baseURL already contains /api
    const res = await api.post("/auth/register", payload);
    console.debug("registerUser response:", res.status, res.data);
    return res.data;
  } catch (err) {
    console.error("registerUser error:", err?.response?.status, err?.response?.data ?? err.message);
    const serverData = err?.response?.data;
    const friendly =
      serverData?.message ||
      (serverData?.errors && JSON.stringify(serverData.errors)) ||
      JSON.stringify(serverData) ||
      err.message;
    const e = new Error(friendly);
    e.raw = serverData;
    throw e;
  }
}

/**
 * Login user and store token/profile.
 * Expects backend to return either { token, user } or { user: { token, ... } } or a user object with token.
 */
export async function loginUser(email, password) {
  try {
    // <-- FIXED: use "/auth/login"
    const res = await api.post("/auth/login", { email, password });
    console.debug("login response (raw):", res);

    const data = res.data ?? null;
    if (!data) throw new Error("Empty response from server");

    let userToStore = null;
    if (data.token && data.user) userToStore = { token: data.token, ...data.user };
    else if (data.user && data.user.token) userToStore = data.user;
    else if (data.token && (data.email || data.name || data.id)) {
      const { token, ...rest } = data;
      userToStore = { token, ...rest };
    } else userToStore = data;

    // Persist
    saveUserObject(userToStore);

    // Also set axios default for this runtime so subsequent calls have Authorization immediately
    try {
      const token = userToStore?.token || userToStore?.accessToken || userToStore?.access_token;
      if (token) {
        api.defaults.headers = api.defaults.headers || {};
        api.defaults.headers.common = api.defaults.headers.common || {};
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }
    } catch (e) {
      // ignore
    }

    return userToStore;
  } catch (err) {
    console.error("loginUser error:", err?.response?.status, err?.response?.data ?? err.message);
    throw err;
  }
}

export function logout() {
  try {
    localStorage.removeItem(USER_KEY);
    if (api.defaults?.headers?.common) delete api.defaults.headers.common["Authorization"];
  } catch (err) {
    console.error("logout error:", err);
  }
}

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch (err) {
    console.error("getCurrentUser parse error:", err);
    return null;
  }
}
// src/utils/auth.js (Create this file)

/**
 * Retrieves the JWT token from localStorage (key 'cr_user')
 * This logic is based on how your services/auth.js stores the user object.
 */
export function getAuthToken() {
    try {
        const raw = localStorage.getItem("cr_user");
        if (raw) {
            const u = JSON.parse(raw);
            // Check for common token key names used in your login logic
            return u?.token || u?.accessToken || u?.access_token || u?.access || null;
        }
    } catch (e) {
        console.warn("Auth: failed to parse cr_user from localStorage", e);
    }
    return null;
}