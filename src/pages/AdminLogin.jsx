import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContextValue";
import { useLoginRateLimit } from "../hooks/useLoginRateLimit";
import LoginRateLimitBanner from "../components/LoginRateLimitBanner";

function AdminLogin() {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();
  const rateLimit = useLoginRateLimit();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (rateLimit.isLocked) return;

    setError("");
    setSubmitting(true);

    try {
      await loginAdmin({ email, password });
      rateLimit.resetLimit();
      navigate("/admin", { replace: true });
    } catch (err) {
      rateLimit.recordError(err);
      setError(err.message || "Unable to authenticate admin.");
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoAdmin() {
    setEmail("admin@campus.edu");
    setPassword("Admin@123");
    setError("");
  }

  return (
    <section className="section auth-section admin-auth-bg">
      <div className="auth-card admin-auth-card">
        <div className="auth-badge admin-badge">Admin Security Portal</div>
        <h1>Admin Login</h1>
        <p className="auth-subtitle">
          Authorized canteen administrators only. Manage menu items, inventory,
          and live student orders.
        </p>

        <LoginRateLimitBanner {...rateLimit} />

        {error && (
          <div className="auth-alert error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="admin-login-email">Admin Email</label>
            <input
              id="admin-login-email"
              type="email"
              placeholder="admin@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={rateLimit.isLocked || submitting}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-login-password">Admin Password</label>
            <div className="password-field">
              <input
                id="admin-login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={rateLimit.isLocked || submitting}
                required
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="submit-btn admin-submit-btn"
            disabled={rateLimit.isLocked || submitting}
          >
            {submitting
              ? "Verifying Credentials..."
              : rateLimit.isLocked
              ? "Portal Locked (Wait to Retry)"
              : "Login to Admin Dashboard"}
          </button>
        </form>

        <div className="demo-helper admin-demo-helper">
          <span>Demo Admin: admin@campus.edu / Admin@123</span>
          <button
            type="button"
            className="demo-fill-btn"
            onClick={fillDemoAdmin}
          >
            Use Demo
          </button>
        </div>

        <div className="auth-footer-links">
          <p>
            Need an admin account?{" "}
            <Link to="/admin/signup">Register Admin</Link>
          </p>
          <p className="portal-switch">
            Are you a student? <Link to="/login">Go to Student Login →</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default AdminLogin;
