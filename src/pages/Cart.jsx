
import { useOutletContext, Link } from "react-router-dom";

function Cart() {
  const { cart, updateQuantity, removeFromCart } =
    useOutletContext();

  const cartItems = Object.values(cart);

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <section className="section">
      <h1>Shopping Cart 🛒</h1>

      {cartItems.length === 0 ? (
        <div className="empty">
          <h2>Your cart is empty!</h2>
          <p>Add some delicious food to continue.</p>
          <Link to="/menu" className="hero-btn">
            Browse Menu
          </Link>
        </div>
      ) : (
        <>
          <div className="cart-list">
            {cartItems.map(item => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.name} />

                <div className="cart-details">
                  <h3>{item.name}</h3>
                  <p>₹{item.price} each</p>

                  <div className="quantity">
                    <button
                      onClick={() =>
                        updateQuantity(item.id, -1)
                      }
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(item.id, 1)
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <h3>
                    ₹{item.price * item.quantity}
                  </h3>

                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-total">
            <h2>Total: ₹{total}</h2>
            <Link to="/checkout" className="hero-btn">
              Proceed to Checkout
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

export default Cart;
