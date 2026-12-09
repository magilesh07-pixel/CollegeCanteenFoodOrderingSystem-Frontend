import { Link, useOutletContext } from "react-router-dom";
import { useAuth } from "../context/authContextValue";

function UserDashboard() {
  const { user, tokenInfo, accessToken } = useAuth();
  const { orders, cart } = useOutletContext();

  const cartItems = Object.values(cart);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const activeOrders = orders.filter((o) => o.status !== "Completed");
  const totalSpent = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);

  const expiresAt = tokenInfo?.payload?.exp
    ? new Date(tokenInfo.payload.exp * 1000).toLocaleString()
    : "Active";

  const maskedToken = accessToken
    ? `${accessToken.slice(0, 18)}...${accessToken.slice(-12)}`
    : "";

  return (
    <section className="section dashboard-section">
      <div className="dashboard-header user-dashboard-header">
        <div>
          <span className="auth-badge user-badge">Student Dashboard</span>
          <h1>Welcome, {user?.name}</h1>
          <p className="dashboard-meta">
            Roll No: <strong>{user?.rollNumber || "N/A"}</strong> | Email:{" "}
            <strong>{user?.email}</strong> | Phone:{" "}
            <strong>{user?.phone || "N/A"}</strong>
          </p>
        </div>

        <div className="jwt-session-pill">
          <span className="jwt-dot" />
          <div>
            <strong>JWT Authenticated</strong>
            <small>Role: {user?.role} | Expires: {expiresAt}</small>
            <code className="token-preview">{maskedToken}</code>
          </div>
        </div>
      </div>

      <div className="admin-stats">
        <div>
          <h2>{orders.length}</h2>
          <p>My Total Orders</p>
        </div>
        <div>
          <h2>{activeOrders.length}</h2>
          <p>Active Orders</p>
        </div>
        <div>
          <h2>₹{totalSpent}</h2>
          <p>Total Spent</p>
        </div>
        <div>
          <h2>{cartCount}</h2>
          <p>Items in Cart</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/menu" className="hero-btn">
          Browse Canteen Menu →
        </Link>
        <Link to="/cart" className="secondary-btn">
          Open Cart ({cartCount})
        </Link>
        <Link to="/orders" className="secondary-btn">
          Track My Orders
        </Link>
      </div>

      <div className="admin-panel">
        <h2>Recent Orders</h2>
        {orders.length === 0 ? (
          <p className="subtitle">
            You have not placed any orders yet. Visit the menu to order fresh
            campus food!
          </p>
        ) : (
          [...orders]
            .reverse()
            .slice(0, 4)
            .map((order) => (
              <div className="admin-food" key={order.id}>
                <div>
                  <h3>Order #{order.id}</h3>
                  <p>
                    {order.items
                      .map((item) => `${item.name} × ${item.quantity}`)
                      .join(", ")}{" "}
                    — <strong>₹{order.total}</strong>
                  </p>
                  <p>{order.date}</p>
                </div>

                <span className="status">{order.status}</span>
              </div>
            ))
        )}
      </div>
    </section>
  );
}

export default UserDashboard;
