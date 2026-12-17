import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

/** Route protégée pour les clients connectés */
export function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="min-h-[50vh] grid place-items-center" role="status">Chargement du compte…</div>;

  if (!user) {
    // si pas connecté → redirection vers login
    return <Navigate to="/login" replace />;
  }

  return children;
}

/** Route protégée pour les admins */
export function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) return <div className="min-h-[50vh] grid place-items-center" role="status">Chargement du compte…</div>;

  if (!user || !isAdmin) {
    // si pas admin → redirection vers home
    return <Navigate to="/" replace />;
  }

  return children;
}
