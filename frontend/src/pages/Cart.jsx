import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import "./Cart.css";

export default function Cart() {
  const { cart, update, remove } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!cart.items.length) return (
    <div className="cart-empty">
      <h1>Your cart is empty</h1>
      <Link to="/" className="btn btn-primary">Start shopping</Link>
    </div>
  );

  return (
    <div className="cart-page">
      <h1>Your Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.items.map(item => (
            <div key={item.id} className="cart-item card">
              <img
                src={item.product.image_url || "https://via.placeholder.com/80?text=?"}
                alt={item.product.name}
                className="cart-item-img"
              />
              <div className="cart-item-info">
                <Link to={`/product/${item.product.slug}`} className="cart-item-name">{item.product.name}</Link>
                <p className="cart-item-price">${Number(item.product.price).toFixed(2)} each</p>
              </div>
              <div className="cart-item-qty">
                <button onClick={() => update(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => update(item.id, item.quantity + 1)}>+</button>
              </div>
              <p className="cart-item-subtotal">${(item.product.price * item.quantity).toFixed(2)}</p>
              <button className="cart-item-remove" onClick={() => remove(item.id)}>✕</button>
            </div>
          ))}
        </div>

        <div className="cart-summary card">
          <h2>Order summary</h2>
          <div className="summary-row"><span>Subtotal</span><span>${cart.total.toFixed(2)}</span></div>
          <div className="summary-row"><span>Shipping</span><span>Free</span></div>
          <div className="summary-row total"><span>Total</span><span>${cart.total.toFixed(2)}</span></div>
          {user ? (
            <button className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }} onClick={() => navigate("/checkout")}>
              Proceed to checkout
            </button>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem", textAlign: "center", display: "block" }}>
              Login to checkout
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
