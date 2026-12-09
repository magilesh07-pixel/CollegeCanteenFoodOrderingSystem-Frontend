import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContextValue";
import { useLoginRateLimit } from "../hooks/useLoginRateLimit";
import LoginRateLimitBanner from "../components/LoginRateLimitBanner";

function UserLogin() {
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const rateLimit = useLoginRateLimit();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || "/dashboard";

  async function handleSubmit(e) {
    e.preventDefault();
    if (rateLimit.isLocked) return;

    setError("");
    setSubmitting(true);

    try {
      await loginUser({ email, password });
      rateLimit.resetLimit();
      navigate(redirectTo, { replace: true });
    } catch (err) {
      rateLimit.recordError(err);
      setError(err.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoStudent() {
    setEmail("student@campus.edu");
    setPassword("Student@123");
    setError("");
  }

  return (
    <section className="section auth-section">
      <div className="auth-card user-auth-card">
        <div className="auth-badge user-badge">Student Portal</div>
        <h1>Student Login</h1>
        <p className="auth-subtitle">
          Sign in to order food, track preparation status, and view your canteen
          dashboard.
        </p>

        <LoginRateLimitBanner {...rateLimit} />

        {error && (
          <div className="auth-alert error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="user-login-email">Campus Email</label>
            <input
              id="user-login-email"
              type="email"
              placeholder="student@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={rateLimit.isLocked || submitting}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="user-login-password">Password</label>
            <div className="password-field">
              <input
                id="user-login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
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
            className="submit-btn"
            disabled={rateLimit.isLocked || submitting}
          >
            {submitting
              ? "Signing in..."
              : rateLimit.isLocked
              ? "Locked (Wait to Retry)"
              : "Login to Student Dashboard"}
          </button>
        </form>

        <div className="demo-helper">
          <span>Demo Student: student@campus.edu / Student@123</span>
          <button
            type="button"
            className="demo-fill-btn"
            onClick={fillDemoStudent}
          >
            Use Demo
          </button>
        </div>

        <div className="auth-footer-links">
          <p>
            New student? <Link to="/signup">Create a Student Account</Link>
          </p>
          <p className="portal-switch">
            Canteen staff? <Link to="/admin/login">Go to Admin Login →</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default UserLogin;
