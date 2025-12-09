import express from "express";
import Form from "../models/Form.js";
import { auth } from "../middleware/auth.js";
import { airtableClient } from "../services/airtable.js";

const router = express.Router();

function mapAirtableFieldType(field) {
  const type = field.type;
  if (type === "singleLineText") return "shortText";
  if (type === "multilineText") return "multilineText";
  if (type === "singleSelect") return "singleSelect";
  if (type === "multipleSelects") return "multiSelect";
  if (type === "multipleAttachments") return "attachment";
  return null;
}

router.get("/bases", auth, async (req, res) => {
  try {
    const client = airtableClient(req.user.accessToken);
    const data = await client.listBases();
    res.json(data);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ message: "Failed to fetch bases" });
  }
});

router.get("/bases/:baseId/tables", auth, async (req, res) => {
  try {
    const client = airtableClient(req.user.accessToken);
    const data = await client.listTables(req.params.baseId);
    res.json(data);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ message: "Failed to fetch tables" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { name, airtableBaseId, airtableTableId, questions } = req.body;

    // Basic validation
    if (!name || !airtableBaseId || !airtableTableId || !questions?.length) {
      return res.status(400).json({ message: "Missing fields" });
    }

    // Reject unsupported field types
    for (const q of questions) {
      if (!["shortText","longText", "multilineText", "singleSelect", "multiSelect", "attachment"].includes(q.type)) {
        return res.status(400).json({ message: `Unsupported field type: ${q.type}` });
      }
    }

    const form = await Form.create({
      owner: req.user._id,
      name,
      airtableBaseId,
      airtableTableId,
      questions
    });

    res.status(201).json(form);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create form" });
  }
});

router.get("/:formId", auth, async (req, res) => {
  try {
    const form = await Form.findById(req.params.formId);
    if (!form) return res.status(404).json({ message: "Form not found" });
    // Optional: ensure owner === req.user._id or public
    res.json(form);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to get form" });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    const forms = await Form.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(forms);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to list forms" });
  }
});

export default router;
