import React, { useEffect, useState } from "react";
import api from "../api/client";
import { useNavigate } from "react-router-dom";

export default function FormBuilder() {
  const [bases, setBases] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedBase, setSelectedBase] = useState("");
  const [selectedTable, setSelectedTable] = useState("");
  const [airtableFields, setAirtableFields] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [formName, setFormName] = useState("");
  const navigate = useNavigate();

  // Fetch bases
  useEffect(() => {
    api
      .get("/forms/bases")
      .then((res) => setBases(res.data.bases || res.data))
      .catch((err) => console.error(err));
  }, []);

  // Fetch tables for a base
  useEffect(() => {
    if (!selectedBase) return;
    api
      .get(`/forms/bases/${selectedBase}/tables`)
      .then((res) => setTables(res.data.tables || res.data))
      .catch((err) => console.error(err));
  }, [selectedBase]);

  // Extract fields from selected table
  useEffect(() => {
    if (!selectedBase || !selectedTable) return;
    const tbl = tables.find((t) => t.id === selectedTable);
    if (!tbl) return;
    setAirtableFields(tbl.fields || []);
  }, [selectedTable, tables, selectedBase]);

  const toggleField = (field) => {
    const exists = questions.find((q) => q.airtableFieldId === field.id);
    if (exists) {
      setQuestions((prev) => prev.filter((q) => q.airtableFieldId !== field.id));
    } else {
      const typeMap = {
        singleLineText: "shortText",
        multilineText: "multilineText",
        singleSelect: "singleSelect",
        multipleSelects: "multiSelect",
        multipleAttachments: "attachment"
      };
      const mappedType = typeMap[field.type];
      if (!mappedType) {
        alert(`Unsupported Airtable field type: ${field.type}`);
        return;
      }

      setQuestions((prev) => [
        ...prev,
        {
          questionKey: field.name.replace(/\s+/g, "_").toLowerCase(),
          airtableFieldId: field.id,
          label: field.name,
          type: mappedType,
          required: false,
          options:
            field.type === "singleSelect" || field.type === "multipleSelects"
              ? (field.options?.choices || []).map((c) => c.name)
              : [],
          conditionalRules: null
        }
      ]);
    }
  };

  const updateQuestion = (index, patch) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  };

  const handleSave = () => {
    if (!formName || !selectedBase || !selectedTable || !questions.length) {
      alert("Fill form name, base, table and pick at least one field");
      return;
    }

    api
      .post("/forms", {
        name: formName,
        airtableBaseId: selectedBase,
        airtableTableId: selectedTable,
        questions
      })
      .then((res) => navigate(`/form/${res.data._id}`))
      .catch((err) => {
        console.error(err.response?.data || err.message);
        alert("Failed to save form");
      });
  };

  const inputStyle = {
    padding: "6px 8px",
    borderRadius: 6,
    border: "1px solid #d1d5db",
    fontSize: 14
  };

  const selectStyle = {
    padding: "6px 8px",
    borderRadius: 6,
    border: "1px solid #d1d5db",
    fontSize: 14
  };

  return (
    <div>
      <h2 style={{ marginBottom: 12 }}>Create Form</h2>

      <div
        style={{
          display: "grid",
          gap: 16,
          marginBottom: 20,
          padding: 16,
          borderRadius: 12,
          background: "#f9fafb",
          border: "1px solid #e5e7eb"
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label style={{ fontSize: 13, color: "#4b5563" }}>Form name</label>
          <input
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder="Product Entry form"
            style={inputStyle}
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 12
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 13, color: "#4b5563" }}>
              Airtable Base
            </label>
            <select
              value={selectedBase}
              onChange={(e) => setSelectedBase(e.target.value)}
              style={selectStyle}
            >
              <option value="">Select base</option>
              {bases.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 13, color: "#4b5563" }}>
              Airtable Table
            </label>
            <select
              value={selectedTable}
              onChange={(e) => setSelectedTable(e.target.value)}
              disabled={!selectedBase}
              style={{
                ...selectStyle,
                backgroundColor: !selectedBase ? "#f3f4f6" : "#fff",
                cursor: !selectedBase ? "not-allowed" : "pointer"
              }}
            >
              <option value="">Select table</option>
              {tables.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gap: 16,
          gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1.4fr)"
        }}
      >
        {/* Left: fields list */}
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            border: "1px solid #e5e7eb",
            background: "#fff"
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: 8, fontSize: 16 }}>
            Fields from Airtable
          </h3>
          {airtableFields.length === 0 ? (
            <p style={{ fontSize: 14, color: "#6b7280" }}>
              Select a base and table to see fields.
            </p>
          ) : (
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                maxHeight: 260,
                overflow: "auto"
              }}
            >
              {airtableFields.map((f) => {
                const checked = questions.some(
                  (q) => q.airtableFieldId === f.id
                );
                return (
                  <li
                    key={f.id}
                    style={{
                      padding: "6px 8px",
                      borderRadius: 8,
                      marginBottom: 4,
                      background: checked ? "#eff6ff" : "transparent",
                      border: checked ? "1px solid #bfdbfe" : "1px solid transparent",
                      display: "flex",
                      alignItems: "center",
                      fontSize: 14
                    }}
                  >
                    <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleField(f)}
                      />
                      <span>{f.name}</span>
                      <span
                        style={{
                          fontSize: 11,
                          padding: "2px 6px",
                          borderRadius: 999,
                          background: "#f3f4f6",
                          color: "#6b7280"
                        }}
                      >
                        {f.type}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right: questions config */}
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            border: "1px solid #e5e7eb",
            background: "#fff"
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8
            }}
          >
            <h3 style={{ margin: 0, fontSize: 16 }}>Questions Config</h3>
            <span style={{ fontSize: 12, color: "#6b7280" }}>
              {questions.length} selected
            </span>
          </div>

          {questions.length === 0 && (
            <p style={{ fontSize: 14, color: "#6b7280" }}>
              No fields selected yet.
            </p>
          )}

          <div style={{ display: "grid", gap: 8 }}>
            {questions.map((q, index) => (
              <div
                key={q.airtableFieldId}
                style={{
                  border: "1px solid #d1d5db",
                  borderRadius: 8,
                  padding: 10,
                  background: "#f9fafb"
                }}
              >
                <div style={{ marginBottom: 6 }}>
                  <label
                    style={{ display: "block", fontSize: 12, color: "#4b5563" }}
                  >
                    Label
                  </label>
                  <input
                    value={q.label}
                    onChange={(e) =>
                      updateQuestion(index, { label: e.target.value })
                    }
                    style={{ ...inputStyle, width: "100%" }}
                  />
                </div>
                <div style={{ marginBottom: 6 }}>
                  <label
                    style={{ display: "block", fontSize: 12, color: "#4b5563" }}
                  >
                    Question Key
                  </label>
                  <input
                    value={q.questionKey}
                    onChange={(e) =>
                      updateQuestion(index, { questionKey: e.target.value })
                    }
                    style={{ ...inputStyle, width: "100%" }}
                  />
                </div>
                <div style={{ marginBottom: 6 }}>
                  <label
                    style={{
                      fontSize: 13,
                      color: "#111827",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={q.required}
                      onChange={(e) =>
                        updateQuestion(index, { required: e.target.checked })
                      }
                    />
                    Required
                  </label>
                </div>

                <details>
                  <summary style={{ fontSize: 13, cursor: "pointer" }}>
                    Conditional Logic (optional)
                  </summary>
                  <div style={{ marginTop: 6, fontSize: 13 }}>
                    <div style={{ marginBottom: 4 }}>
                      <label>Logic:&nbsp;</label>
                      <select
                        value={q.conditionalRules?.logic || "AND"}
                        onChange={(e) =>
                          updateQuestion(index, {
                            conditionalRules: {
                              ...(q.conditionalRules || { conditions: [] }),
                              logic: e.target.value
                            }
                          })
                        }
                        style={selectStyle}
                      >
                        <option value="AND">AND</option>
                        <option value="OR">OR</option>
                      </select>
                    </div>

                    <div style={{ marginTop: 4 }}>
                      <small style={{ color: "#6b7280" }}>
                        Simple demo: one condition
                      </small>
                      <br />
                      <label>If&nbsp;</label>
                      <select
                        value={
                          q.conditionalRules?.conditions?.[0]?.questionKey || ""
                        }
                        onChange={(e) =>
                          updateQuestion(index, {
                            conditionalRules: {
                              logic: q.conditionalRules?.logic || "AND",
                              conditions: [
                                {
                                  questionKey: e.target.value,
                                  operator:
                                    q.conditionalRules?.conditions?.[0]
                                      ?.operator || "equals",
                                  value:
                                    q.conditionalRules?.conditions?.[0]
                                      ?.value || ""
                                }
                              ]
                            }
                          })
                        }
                        style={{ ...selectStyle, marginRight: 4 }}
                      >
                        <option value="">(no condition)</option>
                        {questions
                          .filter(
                            (other) => other.questionKey !== q.questionKey
                          )
                          .map((other) => (
                            <option
                              key={other.questionKey}
                              value={other.questionKey}
                            >
                              {other.label}
                            </option>
                          ))}
                      </select>

                      <select
                        value={
                          q.conditionalRules?.conditions?.[0]?.operator ||
                          "equals"
                        }
                        onChange={(e) =>
                          updateQuestion(index, {
                            conditionalRules: {
                              logic: q.conditionalRules?.logic || "AND",
                              conditions: [
                                {
                                  questionKey:
                                    q.conditionalRules?.conditions?.[0]
                                      ?.questionKey || "",
                                  operator: e.target.value,
                                  value:
                                    q.conditionalRules?.conditions?.[0]
                                      ?.value || ""
                                }
                              ]
                            }
                          })
                        }
                        style={{ ...selectStyle, marginRight: 4 }}
                      >
                        <option value="equals">equals</option>
                        <option value="notEquals">notEquals</option>
                        <option value="contains">contains</option>
                      </select>

                      <input
                        style={{ ...inputStyle, marginTop: 4 }}
                        placeholder="value"
                        value={
                          q.conditionalRules?.conditions?.[0]?.value || ""
                        }
                        onChange={(e) =>
                          updateQuestion(index, {
                            conditionalRules: {
                              logic: q.conditionalRules?.logic || "AND",
                              conditions: [
                                {
                                  questionKey:
                                    q.conditionalRules?.conditions?.[0]
                                      ?.questionKey || "",
                                  operator:
                                    q.conditionalRules?.conditions?.[0]
                                      ?.operator || "equals",
                                  value: e.target.value
                                }
                              ]
                            }
                          })
                        }
                      />
                    </div>
                  </div>
                </details>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        <button
          onClick={handleSave}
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
          Save Form
        </button>
      </div>
    </div>
  );
}
