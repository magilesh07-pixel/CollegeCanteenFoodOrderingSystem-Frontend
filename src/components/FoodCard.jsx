import { useAuth } from "../context/authContextValue";

function FoodCard({ food, addToCart }) {
  const { isAdmin } = useAuth();

  return (
    <div className="food-card">
      <img src={food.image} alt={food.name} />

      <div className="food-info">
        <span className="category">{food.category}</span>

        <h3>{food.name}</h3>

        <p>{food.description}</p>

        <div className="food-bottom">
          <h3>₹{food.price}</h3>

          <button
            disabled={!food.available || isAdmin}
            onClick={() => addToCart(food)}
          >
            {isAdmin
              ? "Admin View"
              : food.available
              ? "Add to Cart +"
              : "Unavailable"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default FoodCard;
