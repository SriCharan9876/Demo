import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    airtableUserId: { type: String, required: true, unique: true },
    email: String,
    name: String,
    accessToken: String,
    refreshToken: String,
    lastLoginAt: Date
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
