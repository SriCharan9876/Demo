// src/routes/auth.js
import express from "express";
import axios from "axios";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import {
  AIRTABLE_CLIENT_ID,
  AIRTABLE_REDIRECT_URI,
  AIRTABLE_OAUTH_AUTH_URL,
  AIRTABLE_OAUTH_TOKEN_URL,
  CLIENT_URL,
  JWT_SECRET
} from "../config/env.js";
import User from "../models/User.js";

const router = express.Router();

// --- PKCE helpers ---

function base64UrlEncode(buffer) {
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function generateCodeVerifier() {
  // 32 random bytes -> ~43 char base64url string (valid PKCE verifier)
  const random = crypto.randomBytes(32);
  return base64UrlEncode(random);
}

function generateCodeChallenge(verifier) {
  const hash = crypto.createHash("sha256").update(verifier).digest();
  return base64UrlEncode(hash);
}

// STEP 1 – redirect to Airtable WITH PKCE
router.get("/airtable/login", (req, res) => {
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);

  // store code_verifier in a short-lived cookie
  res.cookie("airtable_code_verifier", codeVerifier, {
    httpOnly: true,
    secure: false, // set true in production with https
    maxAge: 5 * 60 * 1000 // 5 minutes
  });

  const params = new URLSearchParams({
    client_id: AIRTABLE_CLIENT_ID,
    redirect_uri: AIRTABLE_REDIRECT_URI,
    response_type: "code",
    scope: "data.records:read data.records:write schema.bases:read",
    state: "optional-csrf-token",
    code_challenge: codeChallenge,
    code_challenge_method: "S256"
  });

  res.redirect(`${AIRTABLE_OAUTH_AUTH_URL}?${params.toString()}`);
});

// STEP 2 – callback from Airtable
router.get("/airtable/callback", async (req, res) => {
  try {
    const { code, error, error_description } = req.query;
    if (error) {
      console.error({ error, error_description });
      return res.status(400).send("OAuth error: " + error_description);
    }

    if (!code) return res.status(400).send("No code provided");

    const codeVerifier = req.cookies["airtable_code_verifier"];
    if (!codeVerifier) {
      return res.status(400).send("Missing code_verifier (cookie expired?)");
    }

    // Exchange code for token (WITH code_verifier)
    const tokenResp = await axios.post(
      AIRTABLE_OAUTH_TOKEN_URL,
      new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: AIRTABLE_CLIENT_ID,
        redirect_uri: AIRTABLE_REDIRECT_URI,
        code_verifier: codeVerifier
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const { access_token, refresh_token } = tokenResp.data;

    // Fetch Airtable user profile
    const profileResp = await axios.get("https://api.airtable.com/v0/meta/whoami", {
      headers: { Authorization: `Bearer ${access_token}` }
    });

    const { id: airtableUserId, email, name } = profileResp.data;

    let user = await User.findOne({ airtableUserId });
    if (!user) {
      user = await User.create({
        airtableUserId,
        email,
        name,
        accessToken: access_token,
        refreshToken: refresh_token,
        lastLoginAt: new Date()
      });
    } else {
      user.accessToken = access_token;
      user.refreshToken = refresh_token;
      user.lastLoginAt = new Date();
      await user.save();
    }

    const jwtToken = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "7d" });

    // clear the verifier cookie
    res.clearCookie("airtable_code_verifier");

    // Redirect back to frontend with JWT
    const redirect = `${CLIENT_URL}/oauth/callback?token=${jwtToken}`;
    res.redirect(redirect);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).send("OAuth error");
  }
});

export default router;
