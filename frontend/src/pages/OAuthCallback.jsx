import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function OAuthCallback() {
  const [params] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get("token");
    if (token) {
      login(token);
      navigate("/", { replace: true });
    } else {
      navigate("/login", { replace: true });
    }
  }, [params, login, navigate]);

  return (
    <div style={{ textAlign: "center", padding: 40 }}>
      <div
        style={{
          display: "inline-block",
          background: "#fff",
          padding: "24px 32px",
          borderRadius: 12,
          boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: 16,
            color: "#374151",
          }}
        >
          Processing Airtable login…
        </p>
      </div>
    </div>
  );
}
