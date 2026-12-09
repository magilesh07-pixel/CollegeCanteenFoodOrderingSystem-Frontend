
import { useOutletContext } from "react-router-dom";

function Orders() {
  const { orders } = useOutletContext();

  const statusSteps = [
    "Placed",
    "Preparing",
    "Ready for Pickup",
    "Completed"
  ];

  return (
    <section className="section">
      <h1>My Orders 📦</h1>

      {orders.length === 0 ? (
        <div className="empty">
          <h2>No orders yet!</h2>
          <p>Your placed orders will appear here.</p>
        </div>
      ) : (
        <div className="orders-list">
          {[...orders].reverse().map(order => (
            <div className="order-card" key={order.id}>
              <div className="order-heading">
                <h3>Order #{order.id}</h3>
                <span className="status">
                  {order.status}
                </span>
              </div>

              <p><b>Student:</b> {order.name}</p>
              <p><b>Roll No:</b> {order.rollNumber}</p>
              <p><b>Phone:</b> {order.phone}</p>

              <div className="ordered-items">
                {order.items.map(item => (
                  <p key={item.id}>
                    {item.name} × {item.quantity}
                    {" - "}₹{item.price * item.quantity}
                  </p>
                ))}
              </div>

              <h3>Total: ₹{order.total}</h3>

              <div className="status-steps">
                {statusSteps.map((step, index) => (
                  <div
                    key={step}
                    className={
                      statusSteps.indexOf(order.status) >= index
                        ? "step completed"
                        : "step"
                    }
                  >
                    <span>{index + 1}</span>
                    <small>{step}</small>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Orders;
