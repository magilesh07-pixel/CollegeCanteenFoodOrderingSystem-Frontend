import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContextValue";

function AdminSignup() {
  const { signupAdmin } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("Canteen Operations");
  const [adminCode, setAdminCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await signupAdmin({ name, email, department, adminCode, password });
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to register admin account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section auth-section admin-auth-bg">
      <div className="auth-card admin-auth-card">
        <div className="auth-badge admin-badge">Admin Registration</div>
        <h1>Admin Sign Up</h1>
        <p className="auth-subtitle">
          Create a canteen administrator account using your staff invite code.
        </p>

        {error && (
          <div className="auth-alert error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="admin-signup-name">Full Name</label>
            <input
              id="admin-signup-name"
              type="text"
              placeholder="Enter administrator name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="admin-signup-email">Official Email</label>
              <input
                id="admin-signup-email"
                type="email"
                placeholder="staff@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="admin-signup-dept">Department / Role</label>
              <input
                id="admin-signup-dept"
                type="text"
                placeholder="e.g. Canteen Manager"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="admin-signup-code">Admin Invite Code</label>
            <input
              id="admin-signup-code"
              type="text"
              placeholder="Enter staff invite code"
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              required
            />
            <small className="field-hint">
              Demo Invite Code: <code>CAMPUS-ADMIN-2026</code>
            </small>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="admin-signup-password">Password</label>
              <input
                id="admin-signup-password"
                type="password"
                placeholder="Min 6 characters"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="admin-signup-confirm">Confirm Password</label>
              <input
                id="admin-signup-confirm"
                type="password"
                placeholder="Re-enter password"
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="submit-btn admin-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Registering Admin..." : "Create Admin Account"}
          </button>
        </form>

        <div className="auth-footer-links">
          <p>
            Already an admin? <Link to="/admin/login">Admin Login</Link>
          </p>
          <p className="portal-switch">
            Registering as a student? <Link to="/signup">Student Sign Up →</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default AdminSignup;
