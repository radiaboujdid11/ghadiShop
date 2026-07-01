import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { verifyEmail } from "../api/auth";
import "./Auth.css";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!token) { setStatus("error"); setMsg("No token found in URL."); return; }
    verifyEmail(token)
      .then((r) => { setStatus("success"); setMsg(r.data.message); })
      .catch((e) => { setStatus("error"); setMsg(e.response?.data?.detail || "Verification failed"); });
  }, [token]);

  return (
    <div className="auth-container">
      <div className="auth-card card">
        {status === "loading" && <p>Verifying your email…</p>}
        {status === "success" && (
          <>
            <h1>Email verified!</h1>
            <p className="success-msg">{msg}</p>
            <Link to="/login" className="btn btn-primary" style={{ display: "block", textAlign: "center", marginTop: "1rem" }}>Go to login</Link>
          </>
        )}
        {status === "error" && (
          <>
            <h1>Verification failed</h1>
            <p className="error-msg">{msg}</p>
            <p style={{ marginTop: "1rem", fontSize: "0.85rem" }}>
              <Link to="/login">Login to resend a verification email</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
