import express from "express";
import Form from "../models/Form.js";
import Response from "../models/Response.js";
import { auth } from "../middleware/auth.js";
import { airtableClient } from "../services/airtable.js";

const router = express.Router();

// Helper to validate incoming answers against form schema
function validateAnswers(form, answers) {
  const errors = [];
  const fields = {};

  for (const q of form.questions) {
    const value = answers[q.questionKey];

    if (q.required && (value === undefined || value === null || value === "")) {
      errors.push(`${q.label} is required`);
      continue;
    }

    if (value === undefined || value === null || value === "") {
      continue; // optional omitted
    }

    if (q.type === "singleSelect" && !q.options.includes(value)) {
      errors.push(`${q.label} has invalid value`);
    }

    if (q.type === "multiSelect") {
      if (!Array.isArray(value)) {
        errors.push(`${q.label} must be an array`);
      } else if (!value.every((v) => q.options.includes(v))) {
        errors.push(`${q.label} has invalid options`);
      }
    }

    // Map to Airtable fields:
    if (q.type === "attachment") {
      // Expect value as array of { url } from frontend
      fields[q.airtableFieldId] = value;
    } else {
      fields[q.airtableFieldId] = value;
    }
  }

  return { errors, fields };
}

// Submit response
router.post("/:formId/submit", async (req, res) => {
  try {
    const { answers } = req.body;
    const form = await Form.findById(req.params.formId).populate("owner");
    if (!form) return res.status(404).json({ message: "Form not found" });

    const { errors, fields } = validateAnswers(form, answers);
    if (errors.length) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    // Use owner's Airtable token to insert record
    const client = airtableClient(form.owner.accessToken);
    const airtableRecord = await client.createRecord(
      form.airtableBaseId,
      form.airtableTableId,
      fields
    );

    const resp = await Response.create({
      form: form._id,
      airtableRecordId: airtableRecord.id,
      answers,
      status: "created"
    });

    res.status(201).json(resp);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ message: "Failed to submit response" });
  }
});

// List responses (DB only)
router.get("/:formId/responses", auth, async (req, res) => {
  try {
    const form = await Form.findById(req.params.formId);
    if (!form) return res.status(404).json({ message: "Form not found" });
    if (!form.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const responses = await Response.find({ form: form._id }).sort({ createdAt: -1 });
    res.json(
      responses.map((r) => ({
        id: r._id,
        createdAt: r.createdAt,
        status: r.status,
        answersPreview: r.answers
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to list responses" });
  }
});

export default router;
