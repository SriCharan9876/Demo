import express from "express";
import crypto from "crypto";
import { AIRTABLE_WEBHOOK_SECRET } from "../config/env.js";
import Form from "../models/Form.js";
import ResponseModel from "../models/Response.js";
import { airtableClient } from "../services/airtable.js";

const router = express.Router();

// Optional: verify signature if Airtable sends one
function verifySignature(req) {
  // Example only – adapt to Airtable's webhook signature mechanism
  const signature = req.headers["x-airtable-signature"];
  if (!signature || !AIRTABLE_WEBHOOK_SECRET) return true; // skip in dev
  const rawBody = JSON.stringify(req.body);
  const hmac = crypto
    .createHmac("sha256", AIRTABLE_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");
  return signature === hmac;
}

router.post("/airtable", async (req, res) => {
  try {
    if (!verifySignature(req)) {
      return res.status(401).json({ message: "Invalid signature" });
    }

    const events = req.body?.events || [];
    for (const event of events) {
      const { baseId, tableId, recordId, action } = event;

      // Find form that maps to this base/table
      const form = await Form.findOne({
        airtableBaseId: baseId,
        airtableTableId: tableId
      }).populate("owner");

      if (!form) continue;

      const client = airtableClient(form.owner.accessToken);

      if (action === "delete") {
        await ResponseModel.updateMany(
          { form: form._id, airtableRecordId: recordId },
          { status: "deletedInAirtable" }
        );
      } else if (action === "update") {
        // Fetch latest fields from Airtable and mirror them into answers
        const airtableRecord = await client.getRecord(baseId, tableId, recordId);
        const updatedAnswers = {};

        for (const q of form.questions) {
          const val = airtableRecord.fields[q.airtableFieldId];
          updatedAnswers[q.questionKey] = val;
        }

        await ResponseModel.findOneAndUpdate(
          { form: form._id, airtableRecordId: recordId },
          { answers: updatedAnswers, status: "updated" },
          { upsert: true }
        );
      }
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ message: "Webhook error" });
  }
});

export default router;
