import React from "react";
import { Navigate } from "react-router-dom";
import { getCurrentUser } from "../services/auth";

export default function ProtectedRoute({ children, requireAdmin = false, requireUser = false }) {
  const user = getCurrentUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user.role !== "ADMIN" && user.role !== "ROLE_ADMIN") {
    return <Navigate to="/" replace />;
  }

  if (requireUser && !user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
