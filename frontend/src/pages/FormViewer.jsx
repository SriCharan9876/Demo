import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client";

function shouldShowQuestion(rules, answersSoFar) {
  if (!rules) return true;
  const { logic = "AND", conditions = [] } = rules;
  if (!conditions.length) return true;

  const evalCondition = (cond) => {
    const { questionKey, operator, value } = cond || {};
    if (!questionKey || !operator) return true;
    const answer = answersSoFar?.[questionKey];

    if (answer === undefined || answer === null) return false;

    switch (operator) {
      case "equals":
        return answer === value;
      case "notEquals":
        return answer !== value;
      case "contains":
        if (Array.isArray(answer)) return answer.includes(value);
        if (typeof answer === "string") return answer.includes(String(value));
        return false;
      default:
        return true;
    }
  };

  const results = conditions.map(evalCondition);
  if (logic === "OR") return results.some(Boolean);
  return results.every(Boolean);
}

export default function FormViewer() {
  const { formId } = useParams();
  const [form, setForm] = useState(null);
  const [answers, setAnswers] = useState({});
  const [visibleQuestions, setVisibleQuestions] = useState([]);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    api
      .get(`/forms/${formId}`)
      .then((res) => {
        setForm(res.data);
        setAnswers({});
      })
      .catch((err) => console.error(err));
  }, [formId]);

  useEffect(() => {
    if (!form) return;
    const visible = form.questions.filter((q) =>
      shouldShowQuestion(q.conditionalRules, answers)
    );
    setVisibleQuestions(visible);
  }, [form, answers]);

  const handleChange = (q, value) => {
    setAnswers((prev) => ({ ...prev, [q.questionKey]: value }));
  };

  const handleSubmit = () => {
    const errs = [];
    for (const q of visibleQuestions) {
      const val = answers[q.questionKey];
      if (q.required && (val === undefined || val === null || val === "")) {
        errs.push(`${q.label} is required`);
      }
    }

    if (errs.length) {
      setErrors(errs);
      return;
    }

    api
      .post(`/responses/${form._id}/submit`, { answers })
      .then(() => {
        alert("Submitted!");
        setAnswers({});
        setErrors([]);
      })
      .catch((err) => {
        console.error(err.response?.data || err.message);
        alert("Submit failed");
      });
  };

  const inputStyle = {
    width: "100%",
    padding: "8px 10px",
    borderRadius: 8,
    border: "1px solid #d1d5db",
    fontSize: 14,
    boxSizing: "border-box"
  };

  const selectStyle = {
    width: "100%",
    padding: "8px 10px",
    borderRadius: 8,
    border: "1px solid #d1d5db",
    fontSize: 14,
    boxSizing: "border-box"
  };

  if (!form) {
    return (
      <div style={{ textAlign: "center", padding: 40 }}>
        <div
          style={{
            display: "inline-block",
            padding: "20px 24px",
            borderRadius: 12,
            background: "#fff",
            boxShadow: "0 10px 25px rgba(15,23,42,0.06)",
            fontSize: 14,
            color: "#4b5563"
          }}
        >
          Loading form…
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: 640,
        margin: "0 auto",
        padding: 20,
        borderRadius: 16,
        background: "#ffffff",
        boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)",
        border: "1px solid #e5e7eb"
      }}
    >
      <h2
        style={{
          marginTop: 0,
          marginBottom: 12,
          fontSize: 22,
          letterSpacing: "-0.02em"
        }}
      >
        {form.name}
      </h2>

      {form.description && (
        <p
          style={{
            marginTop: 0,
            marginBottom: 16,
            fontSize: 14,
            color: "#6b7280"
          }}
        >
          {form.description}
        </p>
      )}

      {errors.length > 0 && (
        <div
          style={{
            marginBottom: 16,
            padding: "10px 12px",
            borderRadius: 8,
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#b91c1c",
            fontSize: 13
          }}
        >
          {errors.map((e, i) => (
            <div key={i}>• {e}</div>
          ))}
        </div>
      )}

      <div style={{ display: "grid", gap: 14 }}>
        {visibleQuestions.map((q) => (
          <div key={q.questionKey}>
            <label
              style={{
                display: "block",
                marginBottom: 4,
                fontSize: 14,
                fontWeight: 500,
                color: "#111827"
              }}
            >
              {q.label}{" "}
              {q.required && (
                <span style={{ color: "#ef4444" }}>*</span>
              )}
            </label>

            <div>
              {q.type === "shortText" && (
                <input
                  style={inputStyle}
                  value={answers[q.questionKey] || ""}
                  onChange={(e) => handleChange(q, e.target.value)}
                />
              )}

              {q.type === "longText" && (
                <textarea
                  style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
                  value={answers[q.questionKey] || ""}
                  onChange={(e) => handleChange(q, e.target.value)}
                />
              )}

              {q.type === "singleSelect" && (
                <select
                  style={selectStyle}
                  value={answers[q.questionKey] || ""}
                  onChange={(e) => handleChange(q, e.target.value)}
                >
                  <option value="">Select option</option>
                  {q.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}

              {q.type === "multiSelect" && (
                <select
                  multiple
                  style={selectStyle}
                  value={answers[q.questionKey] || []}
                  onChange={(e) => {
                    const values = Array.from(
                      e.target.selectedOptions
                    ).map((o) => o.value);
                    handleChange(q, values);
                  }}
                >
                  {q.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}

              {q.type === "attachment" && (
                <input
                  type="url"
                  placeholder="Attachment URL"
                  style={inputStyle}
                  value={answers[q.questionKey]?.[0]?.url || ""}
                  onChange={(e) =>
                    handleChange(q, [{ url: e.target.value }])
                  }
                />
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20 }}>
        <button
          onClick={handleSubmit}
          style={{
            padding: "8px 16px",
            borderRadius: 999,
            border: "none",
            background: "#2563eb",
            color: "#fff",
            fontSize: 14,
            cursor: "pointer"
          }}
        >
          Submit
        </button>
      </div>
    </div>
  );
}
