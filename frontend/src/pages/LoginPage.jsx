import React from "react";

export default function LoginPage() {
  const handleLogin = () => {
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
    window.location.href = `${apiUrl}/auth/airtable/login`;
  };

  return (
    <div style={{ maxWidth: "420px", margin: "40px auto", textAlign: "center" }}>
      <div
        style={{
          background: "#fff",
          borderRadius: "16px",
          padding: "24px",
          boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)"
        }}
      >
        <h2
          style={{
            marginBottom: "8px",
            fontSize: "22px",
            letterSpacing: "-0.02em",
            color: "#111827"
          }}
        >
          Login with Airtable
        </h2>

        <p
          style={{
            marginBottom: "20px",
            fontSize: "14px",
            lineHeight: 1.6,
            color: "#4b5563"
          }}
        >
          Connect your Airtable account to build and share dynamic forms.
        </p>

        <button
          onClick={handleLogin}
          style={{
            padding: "10px 18px",
            borderRadius: "9999px",
            border: "none",
            fontSize: "14px",
            fontWeight: 500,
            cursor: "pointer",
            background:
              "linear-gradient(135deg, #0ea5e9 0%, #2563eb 50%, #4f46e5 100%)",
            color: "#fff",
            width: "100%"
          }}
        >
          Login via Airtable
        </button>

        <p style={{ marginTop: "10px", fontSize: "12px", color: "#9ca3af" }}>
          You’ll be redirected to Airtable to authorize access.
        </p>
      </div>
    </div>
  );
}
