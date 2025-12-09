import express from "express";
import mongoose from "mongoose";
import morgan from "morgan";
import cors from "cors";
import cookieParser from "cookie-parser";
import { PORT, MONGODB_URI, CLIENT_URL } from "./config/env.js";

import authRoutes from "./routes/auth.js";
import formRoutes from "./routes/forms.js";
import responseRoutes from "./routes/responses.js";
import webhookRoutes from "./routes/webhooks.js";

const app = express();

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true
  })
);
app.use(cookieParser()); 
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT || 5000, () => {
      console.log(`Server running on port ${PORT || 5000}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

app.get("/", (req, res) => {
  res.json({ status: "ok", service: "airtable-form-builder" });
});

app.use("/auth", authRoutes);
app.use("/forms", formRoutes);
app.use("/responses", responseRoutes);
app.use("/webhooks", webhookRoutes);