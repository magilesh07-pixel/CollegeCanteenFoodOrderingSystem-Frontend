import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/authContextValue";

export function ProtectedRoute({ requiredRole, children }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <section className="section">
        <div className="session-loading">Verifying your session...</div>
      </section>
    );
  }

  if (!isAuthenticated) {
    const loginPath = requiredRole === "admin" ? "/admin/login" : "/login";
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    const homeForRole = user?.role === "admin" ? "/admin" : "/dashboard";
    return <Navigate to={homeForRole} replace />;
  }

  return children;
}

export function GuestOnlyRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <section className="section">
        <div className="session-loading">Checking session...</div>
      </section>
    );
  }

  if (isAuthenticated) {
    const destination = user?.role === "admin" ? "/admin" : "/dashboard";
    return <Navigate to={destination} replace />;
  }

  return children;
}
