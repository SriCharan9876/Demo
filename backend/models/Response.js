import mongoose from "mongoose";

const responseSchema = new mongoose.Schema(
  {
    form: { type: mongoose.Schema.Types.ObjectId, ref: "Form", required: true },
    airtableRecordId: { type: String, required: true },
    answers: { type: mongoose.Schema.Types.Mixed, required: true },
    status: {
      type: String,
      enum: ["created", "updated", "deletedInAirtable"],
      default: "created"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Response", responseSchema);
