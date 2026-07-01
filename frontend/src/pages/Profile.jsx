import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getOrders } from "../api/orders";
import { useAuth } from "../context/AuthContext";
import { resendVerification } from "../api/auth";
import "./Profile.css";

export default function Profile() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resentMsg, setResentMsg] = useState("");

  useEffect(() => {
    getOrders().then(r => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  const statusColor = { pending: "#888", paid: "#388e3c", failed: "#e53935", shipped: "#1565c0", delivered: "#2e7d32", cancelled: "#888" };

  return (
    <div>
      <div className="profile-header card" style={{ marginBottom: "1.5rem" }}>
        <h1>{user.full_name}</h1>
        <p style={{ color: "#666" }}>{user.email}</p>
        {!user.is_verified && (
          <div className="verify-banner">
            <p>Your email is not verified. Some features may be limited.</p>
            {resentMsg
              ? <p className="success-msg">{resentMsg}</p>
              : <button className="btn btn-outline" onClick={async () => { await resendVerification(); setResentMsg("Sent! Check your inbox."); }}>
                  Resend verification
                </button>
            }
          </div>
        )}
      </div>

      <h2 style={{ marginBottom: "1rem" }}>Order history</h2>
      {loading && <div className="spinner-center">Loading orders…</div>}
      {!loading && !orders.length && <p style={{ color: "#888" }}>No orders yet. <Link to="/">Start shopping!</Link></p>}
      <div className="orders-list">
        {orders.map(order => (
          <div key={order.id} className="order-card card">
            <div className="order-header">
              <span className="order-id">Order #{order.id}</span>
              <span className="order-status" style={{ color: statusColor[order.status] || "#888" }}>
                {order.status}
              </span>
            </div>
            <p className="order-total">${Number(order.total_amount).toFixed(2)}</p>
            <p className="order-date">{new Date(order.created_at).toLocaleDateString()}</p>
            <div className="order-items">
              {order.items.map(item => (
                <span key={item.id} className="order-item-chip">
                  {item.quantity}× #{item.product_id}
                </span>
              ))}
            </div>
            <Link to={`/order-confirmation/${order.id}`} className="order-link">View details →</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
