import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContextValue";

function UserSignup() {
  const { signupUser } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [phone, setPhone] = useState("");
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
      await signupUser({ name, email, rollNumber, phone, password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to create student account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section auth-section">
      <div className="auth-card user-auth-card">
        <div className="auth-badge user-badge">Student Registration</div>
        <h1>Student Sign Up</h1>
        <p className="auth-subtitle">
          Create your CampusBites student account to skip canteen queues.
        </p>

        {error && (
          <div className="auth-alert error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="user-signup-name">Full Name</label>
            <input
              id="user-signup-name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="user-signup-roll">Roll Number</label>
              <input
                id="user-signup-roll"
                type="text"
                placeholder="e.g. 22CS105"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="user-signup-phone">Phone Number</label>
              <input
                id="user-signup-phone"
                type="tel"
                placeholder="10-digit mobile"
                pattern="[0-9]{10}"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="user-signup-email">Campus Email</label>
            <input
              id="user-signup-email"
              type="email"
              placeholder="you@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="user-signup-password">Password</label>
              <input
                id="user-signup-password"
                type="password"
                placeholder="Min 6 characters"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="user-signup-confirm">Confirm Password</label>
              <input
                id="user-signup-confirm"
                type="password"
                placeholder="Re-enter password"
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? "Creating Account..." : "Create Student Account"}
          </button>
        </form>

        <div className="auth-footer-links">
          <p>
            Already registered? <Link to="/login">Student Login</Link>
          </p>
          <p className="portal-switch">
            Registering as canteen admin?{" "}
            <Link to="/admin/signup">Admin Sign Up →</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default UserSignup;
