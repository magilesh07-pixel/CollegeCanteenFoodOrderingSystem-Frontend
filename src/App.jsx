import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

import Food from "./data/Food";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/authContextValue";
import { apiRequest } from "./utils/api";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import {
  GuestOnlyRoute,
  ProtectedRoute,
} from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Admin from "./pages/Admin";
import UserDashboard from "./pages/UserDashboard";
import UserLogin from "./pages/UserLogin";
import UserSignup from "./pages/UserSignup";
import AdminLogin from "./pages/AdminLogin";
import AdminSignup from "./pages/AdminSignup";

import "./App.css";

function Layout({ cartCount, appData }) {
  return (
    <>
      <Navbar cartCount={cartCount} />

      <main>
        <Outlet context={appData} />
      </main>

      <Footer />
    </>
  );
}

function AppContent() {
  const { isAuthenticated, user } = useAuth();

  const [foods, setFoods] = useState(Food);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || {};
    } catch {
      return {};
    }
  });
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    let active = true;

    async function loadFoods() {
      try {
        const res = await apiRequest("/api/foods", { auth: false });
        if (active && Array.isArray(res.foods)) {
          setFoods(res.foods);
        }
      } catch {
        // Keep initial Food data if API is temporarily unavailable
      }
    }

    loadFoods();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    let active = true;

    async function loadOrders() {
      try {
        const res = await apiRequest("/api/orders", { auth: true });
        if (active && Array.isArray(res.orders)) {
          setOrders(res.orders);
        }
      } catch {
        if (active) setOrders([]);
      }
    }

    loadOrders();
    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id, user?.role]);

  function addToCart(food) {
    if (!food.available) return;

    setCart((prev) => ({
      ...prev,
      [food.id]: prev[food.id]
        ? {
            ...prev[food.id],
            quantity: prev[food.id].quantity + 1,
          }
        : { ...food, quantity: 1 },
    }));
  }

  function updateQuantity(id, change) {
    setCart((prev) => {
      const item = prev[id];
      if (!item) return prev;

      const quantity = item.quantity + change;
      if (quantity <= 0) {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      }

      return {
        ...prev,
        [id]: { ...item, quantity },
      };
    });
  }

  function removeFromCart(id) {
    setCart((prev) => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
  }

  async function placeOrder(student) {
    const items = Object.values(cart).map((item) => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
    }));

    const res = await apiRequest("/api/orders", {
      method: "POST",
      body: {
        ...student,
        items,
      },
      auth: true,
    });

    setOrders((prev) => [...prev, res.order]);
    setCart({});
    return res.order;
  }

  async function addFood(food) {
    const res = await apiRequest("/api/foods", {
      method: "POST",
      body: food,
      auth: true,
    });
    setFoods((prev) => [...prev, res.food]);
    return res.food;
  }

  async function deleteFood(id) {
    await apiRequest(`/api/foods/${id}`, {
      method: "DELETE",
      auth: true,
    });

    setFoods((prev) => prev.filter((food) => food.id !== id));
    setCart((prev) => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
  }

  async function updateFood(id, changes) {
    const res = await apiRequest(`/api/foods/${id}`, {
      method: "PATCH",
      body: changes,
      auth: true,
    });

    setFoods((prev) =>
      prev.map((food) => (food.id === id ? res.food : food))
    );

    if (changes.available === false) {
      setCart((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
    }
  }

  async function updateOrderStatus(id, status) {
    const res = await apiRequest(`/api/orders/${id}/status`, {
      method: "PATCH",
      body: { status },
      auth: true,
    });

    setOrders((prev) =>
      prev.map((order) => (order.id === id ? res.order : order))
    );
  }

  const cartCount = Object.values(cart).reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const visibleOrders = isAuthenticated ? orders : [];

  const appData = {
    foods,
    cart,
    orders: visibleOrders,
    addToCart,
    updateQuantity,
    removeFromCart,
    placeOrder,
    addFood,
    deleteFood,
    updateFood,
    updateOrderStatus,
  };

  return (
    <Routes>
      <Route element={<Layout cartCount={cartCount} appData={appData} />}>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/cart" element={<Cart />} />

        {/* Separate User Auth Pages */}
        <Route
          path="/login"
          element={
            <GuestOnlyRoute>
              <UserLogin />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/user/login"
          element={
            <GuestOnlyRoute>
              <UserLogin />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestOnlyRoute>
              <UserSignup />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/user/signup"
          element={
            <GuestOnlyRoute>
              <UserSignup />
            </GuestOnlyRoute>
          }
        />

        {/* Separate Admin Auth Pages */}
        <Route
          path="/admin/login"
          element={
            <GuestOnlyRoute>
              <AdminLogin />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/admin/signup"
          element={
            <GuestOnlyRoute>
              <AdminSignup />
            </GuestOnlyRoute>
          }
        />

        {/* User Protected Dashboard & Pages */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requiredRole="user">
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute requiredRole="user">
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute requiredRole="user">
              <Orders />
            </ProtectedRoute>
          }
        />

        {/* Admin Protected Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <Admin />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<h1 className="not-found">404 - Page Not Found</h1>}
        />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
