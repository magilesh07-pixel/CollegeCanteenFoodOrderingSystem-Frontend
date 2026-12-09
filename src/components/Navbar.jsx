import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContextValue";

function Navbar({ cartCount }) {
  const { isAuthenticated, isAdmin, isUser, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    const wasAdmin = isAdmin;
    await logout();
    navigate(wasAdmin ? "/admin/login" : "/login", { replace: true });
  }

  return (
    <nav className="navbar">
      <h2 className="logo">CampusBites 🍔</h2>

      <div className="nav-links">
        {!isAdmin && <NavLink to="/">Home</NavLink>}
        <NavLink to="/menu">{isAdmin ? "Menu Preview" : "Menu"}</NavLink>

        {isUser && (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/cart">Cart ({cartCount})</NavLink>
            <NavLink to="/orders">My Orders</NavLink>
          </>
        )}

        {isAdmin && <NavLink to="/admin">Admin Dashboard</NavLink>}

        {!isAuthenticated && (
          <>
            <NavLink to="/cart">Cart ({cartCount})</NavLink>
            <NavLink to="/login" className="nav-pill-link">
              User Login
            </NavLink>
            <NavLink to="/signup">User Sign Up</NavLink>
            <NavLink to="/admin/login" className="nav-admin-link">
              Admin Portal
            </NavLink>
          </>
        )}

        {isAuthenticated && (
          <div className="nav-user-controls">
            <span className={`nav-role-badge ${isAdmin ? "admin" : "user"}`}>
              {isAdmin ? "Admin" : "Student"}: {user?.name}
            </span>
            <button
              type="button"
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
