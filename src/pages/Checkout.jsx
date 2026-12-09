import { useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContextValue";

function Checkout() {
  const { cart, placeOrder } = useOutletContext();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || "");
  const [rollNumber, setRollNumber] = useState(user?.rollNumber || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const items = Object.values(cart);

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      navigate("/menu");
      return;
    }

    setSubmitting(true);
    try {
      await placeOrder({
        name,
        rollNumber,
        phone,
      });
      navigate("/orders");
    } catch (err) {
      setError(err.message || "Failed to place order.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section">
      <h1>Checkout 🧾</h1>

      <div className="checkout-container">
        {error && (
          <div className="auth-alert error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label>Student Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Roll Number</label>
          <input
            type="text"
            placeholder="Enter your roll number"
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            placeholder="Enter phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            pattern="[0-9]{10}"
            required
          />

          <div className="order-summary">
            <h3>Order Summary</h3>
            <p>
              Items: {items.reduce((sum, item) => sum + item.quantity, 0)}
            </p>
            <h2>Total: ₹{total}</h2>
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={items.length === 0 || submitting}
          >
            {submitting ? "Placing Order..." : "Confirm Order"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Checkout;
