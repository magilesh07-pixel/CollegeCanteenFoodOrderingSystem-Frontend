import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../context/authContextValue";

function Admin() {
  const { user, tokenInfo, accessToken } = useAuth();
  const {
    foods,
    orders,
    addFood,
    deleteFood,
    updateFood,
    updateOrderStatus,
  } = useOutletContext();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Snacks");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const expiresAt = tokenInfo?.payload?.exp
    ? new Date(tokenInfo.payload.exp * 1000).toLocaleString()
    : "Active";

  const maskedToken = accessToken
    ? `${accessToken.slice(0, 18)}...${accessToken.slice(-12)}`
    : "";

  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  async function handleAddFood(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    setSubmitting(true);

    try {
      await addFood({
        name,
        price: Number(price),
        category,
        image: image || "https://placehold.co/400x250?text=Food",
        description,
      });

      setName("");
      setPrice("");
      setCategory("Snacks");
      setImage("");
      setDescription("");
      setFeedback({ type: "success", text: "Food item added successfully!" });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to add food item.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleAvailability(food) {
    try {
      await updateFood(food.id, { available: !food.available });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to update availability.",
      });
    }
  }

  async function handleDeleteFood(id) {
    try {
      await deleteFood(id);
      setFeedback({ type: "success", text: "Food item deleted." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to delete food item.",
      });
    }
  }

  async function handleOrderStatusChange(id, status) {
    try {
      await updateOrderStatus(id, status);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to update order status.",
      });
    }
  }

  return (
    <section className="section admin-section">
      <div className="dashboard-header admin-dashboard-header">
        <div>
          <span className="auth-badge admin-badge">Admin Control Panel</span>
          <h1>Admin Dashboard ⚙️</h1>
          <p className="dashboard-meta">
            Signed in as <strong>{user?.name}</strong> (
            {user?.department || "Canteen Operations"}) — {user?.email}
          </p>
        </div>

        <div className="jwt-session-pill admin-jwt-pill">
          <span className="jwt-dot" />
          <div>
            <strong>Admin JWT Active</strong>
            <small>
              Role: {user?.role} | Expires: {expiresAt}
            </small>
            <code className="token-preview">{maskedToken}</code>
          </div>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`auth-alert ${
            feedback.type === "error" ? "error" : "success"
          }`}
          role="status"
        >
          {feedback.text}
        </div>
      )}

      <div className="admin-stats">
        <div>
          <h2>{foods.length}</h2>
          <p>Total Food Items</p>
        </div>

        <div>
          <h2>{orders.length}</h2>
          <p>Total Orders</p>
        </div>

        <div>
          <h2>
            {orders.filter((order) => order.status !== "Completed").length}
          </h2>
          <p>Pending Orders</p>
        </div>

        <div>
          <h2>₹{totalRevenue}</h2>
          <p>Total Revenue</p>
        </div>
      </div>

      <div className="admin-panel">
        <h2>Add New Food</h2>

        <form onSubmit={handleAddFood} className="admin-form">
          <input
            placeholder="Food name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="number"
            placeholder="Price"
            min="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Breakfast</option>
            <option>Lunch</option>
            <option>Snacks</option>
            <option>Drinks</option>
          </select>

          <input
            placeholder="Image URL (optional)"
            value={image}
            onChange={(e) => setImage(e.target.value)}
          />

          <input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <button className="submit-btn" disabled={submitting}>
            {submitting ? "Adding..." : "Add Food Item"}
          </button>
        </form>
      </div>

      <div className="admin-panel">
        <h2>Manage Food Menu</h2>

        <div className="admin-table">
          {foods.map((food) => (
            <div className="admin-food" key={food.id}>
              <div>
                <h3>{food.name}</h3>
                <p>
                  ₹{food.price} | {food.category}
                </p>
              </div>

              <div className="admin-actions">
                <button
                  className={`availability-btn ${
                    food.available ? "" : "unavailable"
                  }`}
                  onClick={() => handleToggleAvailability(food)}
                >
                  {food.available ? "Available" : "Unavailable"}
                </button>

                <button
                  className="remove-btn"
                  onClick={() => handleDeleteFood(food.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-panel">
        <h2>Manage Orders</h2>

        {orders.length === 0 ? (
          <p>No orders received yet.</p>
        ) : (
          [...orders].reverse().map((order) => (
            <div className="admin-food" key={order.id}>
              <div>
                <h3>Order #{order.id}</h3>
                <p>
                  {order.name} ({order.rollNumber}) —{" "}
                  <strong>₹{order.total}</strong>
                </p>
                <p>
                  {order.items
                    ?.map((item) => `${item.name} × ${item.quantity}`)
                    .join(", ")}
                </p>
              </div>

              <select
                value={order.status}
                onChange={(e) =>
                  handleOrderStatusChange(order.id, e.target.value)
                }
              >
                <option>Placed</option>
                <option>Preparing</option>
                <option>Ready for Pickup</option>
                <option>Completed</option>
              </select>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default Admin;
