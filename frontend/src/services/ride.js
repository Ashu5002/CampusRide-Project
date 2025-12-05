// src/services/ride.js
import api from "./api";

/**
 * Normalize response bodies into an array of rides.
 * Accepts: Array, {data:[]}, {content:[]}, {rides:[]}, {result:[]}, {items:[]}, {body:[]},
 * {payload:{data:[]}}, or an object with first array value.
 */
function normalizeResponseData(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;

    // Common wrapper keys
    const keys = ["data", "content", "rides", "result", "items", "body", "rows"];
    for (const k of keys) {
        if (Array.isArray(raw[k])) return raw[k];
    }

    // nested payload cases
    if (raw.payload && Array.isArray(raw.payload.data)) return raw.payload.data;
    if (raw.payload && Array.isArray(raw.payload.items)) return raw.payload.items;

    // sometimes axios wraps: { data: { data: [...] } } handled by caller; here we just try to find an array
    const firstArray = Object.values(raw).find(v => Array.isArray(v));
    if (firstArray) return firstArray;

    // no arrays found
    return [];
}

/**
 * Helper to retrieve token from common localStorage location
 */
function getAuthTokenFromLocalStorage() {
    let token = null;
    try {
        const raw = localStorage.getItem("cr_user");
        if (raw) {
            const u = JSON.parse(raw);
            token = u?.token || u?.accessToken || u?.access_token || u?.access || null;
        }
    } catch (e) {
        console.warn("Auth: failed to parse cr_user from localStorage", e);
    }
    return token;
}


/**
 * Returns all open rides (GET /api/rides)
 */
export async function listRides() {
    try {
        const res = await api.get("/rides");
        console.debug("listRides - full response:", {
            status: res.status,
            headers: res.headers,
            data: res.data,
        });

        // normalize and return
        return normalizeResponseData(res.data);
    } catch (err) {
        console.error("listRides error:", err?.response?.status, err?.response?.data ?? err.message);
        throw err;
    }
}

/**
 * 🚀 NEW FUNCTION: Fetch rides offered by the currently authenticated user (RIDER)
 * Uses GET /api/rides/my-offers
 */
export async function getRiderOffers() {
    const token = getAuthTokenFromLocalStorage();
    if (!token) {
        throw new Error("Authentication token is missing. Cannot fetch offers.");
    }

    const config = {
        headers: { Authorization: `Bearer ${token}` }
    };
    console.debug("getRiderOffers: attaching Authorization header");
    
    try {
        const res = await api.get("/rides/my-offers", config);
        console.debug("getRiderOffers - full response:", { status: res.status, data: res.data });

        return normalizeResponseData(res.data);
    } catch (err) {
        console.error("getRiderOffers error:", err?.response?.status, err?.response?.data ?? err.message);
        throw err;
    }
}

/**
 * Search rides by from, to, optional date
 * Uses GET /api/rides with query params (backend handles filtering)
 */
export async function searchRides(from, to, date = null) {
    try {
        const params = {};
        if (from) params.from = from;
        if (to) params.to = to;
        if (date) params.date = date;

        const res = await api.get("/rides", { params });
        console.debug("searchRides - full response:", { status: res.status, params, data: res.data });

        return normalizeResponseData(res.data);
    } catch (err) {
        console.error("searchRides error:", err?.response?.status, err?.response?.data ?? err.message);
        throw err;
    }
}

/**
 * Create a ride (POST /api/rides)
 */
export async function createRide(payload) {
    const token = getAuthTokenFromLocalStorage();
    const config = {};
    if (token) {
        config.headers = { Authorization: `Bearer ${token}` };
        console.debug("createRide: attaching Authorization header");
    } else {
        console.warn("createRide: no token found — request will be unauthenticated");
    }

    try {
        const res = await api.post("/rides", payload, config);
        console.debug("createRide:", res.status, res.data);
        return res.data;
    } catch (err) {
        console.error("createRide error:", err?.response?.status, err?.response?.data ?? err.message);
        throw err;
    }
}

/**
 * Book a ride (POST /api/rides/{id}/book)
 */
export async function bookRide(rideId) {
    if (!rideId) throw new Error("bookRide: missing rideId");

    const token = getAuthTokenFromLocalStorage();
    const config = {};
    if (token) {
        config.headers = { Authorization: `Bearer ${token}` };
        console.debug("bookRide: attaching Authorization header");
    } else {
        console.warn("bookRide: no token found — request may be unauthenticated");
    }

    try {
        const res = await api.post(`/rides/${rideId}/book`, {}, config);
        console.debug("bookRide response:", res.status, res.data);
        return res.data;
    } catch (err) {
        console.error("bookRide error:", err?.response?.status, err?.response?.data ?? err.message);
        throw err;
    }
}


export default {
    listRides, 
    searchRides,
    createRide,
    bookRide,
    getRiderOffers, // 🚀 NEW EXPORT
};