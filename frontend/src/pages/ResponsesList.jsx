import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client";

export default function ResponsesList() {
  const { formId } = useParams();
  const [responses, setResponses] = useState([]);

  useEffect(() => {
    api
      .get(`/responses/${formId}/responses`)
      .then((res) => setResponses(res.data))
      .catch((err) => console.error(err));
  }, [formId]);

  return (
    <div>
      <h2 style={{ marginBottom: 12 }}>Responses</h2>
      {responses.length === 0 ? (
        <p style={{ color: "#6b7280" }}>No responses yet.</p>
      ) : (
        <div
          style={{
            borderRadius: 12,
            border: "1px solid #e5e7eb",
            overflow: "hidden",
            background: "#fff",
            boxShadow: "0 10px 25px rgba(15,23,42,0.06)"
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 14
            }}
          >
            <thead>
              <tr
                style={{
                  background: "#f9fafb",
                  borderBottom: "1px solid #e5e7eb"
                }}
              >
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px 10px",
                    fontWeight: 500,
                    color: "#4b5563",
                    fontSize: 13
                  }}
                >
                  ID
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px 10px",
                    fontWeight: 500,
                    color: "#4b5563",
                    fontSize: 13
                  }}
                >
                  Created
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px 10px",
                    fontWeight: 500,
                    color: "#4b5563",
                    fontSize: 13
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px 10px",
                    fontWeight: 500,
                    color: "#4b5563",
                    fontSize: 13
                  }}
                >
                  Answers (JSON)
                </th>
              </tr>
            </thead>
            <tbody>
              {responses.map((r, idx) => (
                <tr
                  key={r.id}
                  style={{
                    borderTop: "1px solid #e5e7eb",
                    background: idx % 2 === 0 ? "#ffffff" : "#f9fafb"
                  }}
                >
                  <td style={{ padding: "8px 10px", fontFamily: "monospace" }}>
                    {r.id}
                  </td>
                  <td style={{ padding: "8px 10px" }}>
                    {new Date(r.createdAt).toLocaleString()}
                  </td>
                  <td style={{ padding: "8px 10px" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "2px 8px",
                        borderRadius: 999,
                        fontSize: 12,
                        background:
                          r.status === "synced"
                            ? "#ecfdf3"
                            : "#fef3c7",
                        color:
                          r.status === "synced"
                            ? "#15803d"
                            : "#92400e"
                      }}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td style={{ padding: "8px 10px" }}>
                    <div
                      style={{
                        maxWidth: 360,
                        maxHeight: 140,
                        overflow: "auto",
                        borderRadius: 8,
                        background: "#0b1120",
                        color: "#e5e7eb",
                        fontSize: 12,
                        padding: "6px 8px"
                      }}
                    >
                      <pre
                        style={{
                          margin: 0,
                          whiteSpace: "pre-wrap",
                          wordBreak: "break-word"
                        }}
                      >
                        {JSON.stringify(r.answersPreview, null, 2)}
                      </pre>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
