import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import OAuthCallback from "./pages/OAuthCallback";
import Dashboard from "./pages/Dashboard";
import FormBuilder from "./pages/FormBuilder";
import FormViewer from "./pages/FormViewer";
import ResponsesList from "./pages/ResponsesList";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { token, logout } = useAuth();

  const headerButtonStyle = {
    padding: "6px 12px",
    borderRadius: "9999px",
    border: "1px solid #d0d0d0",
    background: "#fff",
    fontSize: "14px",
    cursor: "pointer",
    textDecoration: "none",
    color: "#111"
  };

  const linkStyle = {
    fontWeight: 600,
    textDecoration: "none",
    color: "#111827",
    letterSpacing: "-0.02em"
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(180deg, #f5f5f7 0%, #f3f4f6 40%, #f9fafb 100%)"
      }}
    >
      <div
        style={{
          fontFamily:
            "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          maxWidth: "960px",
          margin: "0 auto",
          padding: "24px"
        }}
      >
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
            padding: "12px 16px",
            borderRadius: "9999px",
            background: "#fff",
            boxShadow: "0 8px 20px rgba(15, 23, 42, 0.06)"
          }}
        >
          <Link to="/" style={linkStyle}>
            Airtable Form Builder
          </Link>

          <div style={{ display: "flex", gap: "8px" }}>
            {token ? (
              <button style={headerButtonStyle} onClick={logout}>
                Logout
              </button>
            ) : (
              <Link to="/login" style={headerButtonStyle}>
                Login
              </Link>
            )}
          </div>
        </header>

        <main
          style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "20px",
            boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)"
          }}
        >
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/oauth/callback" element={<OAuthCallback />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/forms/new"
              element={
                <ProtectedRoute>
                  <FormBuilder />
                </ProtectedRoute>
              }
            />

            {/* public form */}
            <Route path="/form/:formId" element={<FormViewer />} />

            {/* owner-only */}
            <Route
              path="/forms/:formId/responses"
              element={
                <ProtectedRoute>
                  <ResponsesList />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}
