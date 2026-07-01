import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">ghadiShop</Link>
      <div className="navbar-links">
        <Link to="/">Home</Link>
        <Link to="/cart" className="cart-link">
          Cart {count > 0 && <span className="badge">{count}</span>}
        </Link>
        {user ? (
          <>
            <Link to="/profile">Profile</Link>
            {user.is_admin && <Link to="/admin/products">Admin</Link>}
            <button onClick={handleLogout} className="btn-link">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup" className="btn-primary-sm">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
