import { useOutletContext, Link } from "react-router-dom";
import FoodCard from "../components/FoodCard";
import { useAuth } from "../context/authContextValue";

function Home() {
  const { foods, addToCart } = useOutletContext();
  const { isAuthenticated, isAdmin } = useAuth();

  const featuredFoods = foods.filter((food) => food.available).slice(0, 4);

  return (
    <div>
      <section className="hero">
        <div className="hero-content">
          <span>WELCOME TO CAMPUSBITES</span>

          <h1>
            Delicious Food, <br />
            Delivered to Your Campus!
          </h1>

          <p>
            Skip the queue. Explore your favourite food and order directly from
            your college canteen.
          </p>

          <div className="hero-actions">
            <Link to="/menu" className="hero-btn">
              Explore Menu →
            </Link>

            {!isAuthenticated ? (
              <>
                <Link to="/login" className="hero-secondary-btn">
                  Student Login / Sign Up
                </Link>
                <Link to="/admin/login" className="hero-admin-btn">
                  Admin Portal
                </Link>
              </>
            ) : (
              <Link
                to={isAdmin ? "/admin" : "/dashboard"}
                className="hero-secondary-btn"
              >
                Go to {isAdmin ? "Admin Dashboard" : "My Dashboard"} →
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Popular Food Items</h2>
        <p className="subtitle">Discover our students' favourite dishes.</p>

        <div className="food-grid">
          {featuredFoods.map((food) => (
            <FoodCard key={food.id} food={food} addToCart={addToCart} />
          ))}
        </div>

        <Link to="/menu" className="view-all">
          View All Food Items →
        </Link>
      </section>
    </div>
  );
}

export default Home;
