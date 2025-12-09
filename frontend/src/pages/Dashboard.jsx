import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

export default function Dashboard() {
  const [forms, setForms] = useState([]);

  useEffect(() => {
    api
      .get("/forms")
      .then((res) => setForms(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div>
      <h2 style={{ marginBottom: 12, letterSpacing: "-0.01em" }}>Your Forms</h2>

      <div style={{ marginBottom: 20 }}>
        <Link
          to="/forms/new"
          style={{
            padding: "8px 14px",
            borderRadius: 8,
            background: "#2563eb",
            color: "#fff",
            textDecoration: "none",
            fontSize: 14,
          }}
        >
          + Create New Form
        </Link>
      </div>

      {forms.length === 0 ? (
        <p style={{ color: "#6b7280" }}>No forms yet. Create one to get started.</p>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {forms.map((f) => (
            <div
              key={f._id}
              style={{
                background: "#fff",
                padding: "14px 16px",
                borderRadius: 10,
                boxShadow: "0 8px 18px rgba(0,0,0,0.06)",
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {f.name}
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <Link to={`/form/${f._id}`}>Fill form</Link>
                <Link to={`/forms/${f._id}/responses`}>Responses</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
