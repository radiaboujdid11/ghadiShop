import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getOrder } from "../api/orders";
import "./Auth.css";

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    getOrder(id).then(r => setOrder(r.data));
  }, [id]);

  if (!order) return <div className="spinner-center">Loading order…</div>;

  const isPaid = order.status === "paid";

  return (
    <div className="auth-container">
      <div className="auth-card card" style={{ maxWidth: 520 }}>
        {isPaid ? (
          <>
            <div style={{ fontSize: "3rem", textAlign: "center" }}>🎉</div>
            <h1 style={{ textAlign: "center" }}>Order confirmed!</h1>
            <p style={{ color: "#666", textAlign: "center" }}>Order #{order.id} — ${Number(order.total_amount).toFixed(2)}</p>
          </>
        ) : (
          <>
            <h1>Order #{order.id}</h1>
            <p>Status: <strong>{order.status}</strong></p>
          </>
        )}
        <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem", justifyContent: "center" }}>
          <Link to="/" className="btn btn-outline">Continue shopping</Link>
          <Link to="/profile" className="btn btn-primary">My orders</Link>
        </div>
      </div>
    </div>
  );
}
