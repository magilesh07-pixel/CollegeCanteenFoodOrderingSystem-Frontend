
import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import FoodCard from "../components/FoodCard";

function Menu() {
  const { foods, addToCart } = useOutletContext();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = [
    "All", "Breakfast", "Lunch", "Snacks", "Drinks"
  ];

  const filteredFoods = foods.filter(food => {
    const matchesSearch = food.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || food.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <section className="section">
      <h1>Our Food Menu 🍽️</h1>
      <p className="subtitle">
        Choose your favourite food.
      </p>

      <input
        className="search-box"
        type="text"
        placeholder="Search food..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="category-list">
        {categories.map(item => (
          <button
            key={item}
            className={category === item ? "active" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="food-grid">
        {filteredFoods.map(food => (
          <FoodCard
            key={food.id}
            food={food}
            addToCart={addToCart}
          />
        ))}
      </div>

      {filteredFoods.length === 0 && (
        <p>No food items found.</p>
      )}
    </section>
  );
}

export default Menu;
