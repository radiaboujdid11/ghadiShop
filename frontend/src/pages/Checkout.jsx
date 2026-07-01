import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { createPaymentIntent } from "../api/orders";
import { useAuth } from "../context/AuthContext";
import { resendVerification } from "../api/auth";
import "./Checkout.css";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

function PaymentForm({ orderId }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setError("");
    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/order-confirmation/${orderId}` },
      redirect: "if_required",
    });
    if (stripeError) {
      setError(stripeError.message);
      setProcessing(false);
    } else {
      navigate(`/order-confirmation/${orderId}`);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      {error && <p className="error-msg" style={{ marginTop: "1rem" }}>{error}</p>}
      <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "1.5rem" }} disabled={!stripe || processing}>
        {processing ? "Processing…" : "Pay now"}
      </button>
      <p style={{ fontSize: "0.75rem", color: "#888", marginTop: "0.5rem", textAlign: "center" }}>
        Test card: 4242 4242 4242 4242 — any future date — any CVC
      </p>
    </form>
  );
}

export default function Checkout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [clientSecret, setClientSecret] = useState("");
  const [orderId, setOrderId] = useState(null);
  const [error, setError] = useState("");
  const [resentMsg, setResentMsg] = useState("");

  useEffect(() => {
    if (user && !user.is_verified) return;
    createPaymentIntent()
      .then(r => { setClientSecret(r.data.client_secret); setOrderId(r.data.order_id); })
      .catch(e => setError(e.response?.data?.detail || "Could not start checkout"));
  }, [user]);

  const handleResend = async () => {
    await resendVerification();
    setResentMsg("Verification email sent!");
  };

  if (user && !user.is_verified) return (
    <div className="checkout-container">
      <div className="checkout-card card">
        <h1>Verify your email first</h1>
        <p>You need to verify your email before checking out.</p>
        {resentMsg
          ? <p className="success-msg">{resentMsg}</p>
          : <button className="btn btn-outline" style={{ marginTop: "1rem" }} onClick={handleResend}>Resend verification email</button>
        }
      </div>
    </div>
  );

  return (
    <div className="checkout-container">
      <div className="checkout-card card">
        <h1>Checkout</h1>
        {error && <p className="error-msg">{error}</p>}
        {clientSecret ? (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <PaymentForm orderId={orderId} />
          </Elements>
        ) : (
          !error && <p className="spinner-center">Preparing checkout…</p>
        )}
      </div>
    </div>
  );
}
