import { google } from "googleapis";
import { clientOrigin } from "../config/origins.js";
import mongoose from "mongoose";
import Application from "../models/Application.js";
import OptOut from "../models/OptOut.js";
import User from "../models/User.js";
import {
  createGmailAuthUrl,
  getOAuth2Client,
  sendViaGmailApi,
  verifyOAuthState,
} from "../utils/gmailService.js";
import { decryptToken, encryptToken } from "../utils/tokenCrypto.js";

const DAILY_LIMITS = {
  starter: 10,
  pro: 20,
  enterprise: 50,
};

function checkDatabaseReady(res) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      ok: false,
      message: "Database is not connected yet. Please add MONGO_URI in server/.env.",
    });
    return false;
  }
  return true;
}

function getUtcDateKey() {
  return new Date().toISOString().slice(0, 10);
}

function getEffectiveDailyCount(user) {
  const today = getUtcDateKey();
  return user.dailySentDate === today ? user.dailySentCount || 0 : 0;
}

/**
 * GET /api/gmail/status
 */
export function getGmailStatus(req, res) {
  const dailyLimit = DAILY_LIMITS[req.user.plan] || DAILY_LIMITS.starter;
  const dailySentCount = getEffectiveDailyCount(req.user);

  let oauthConfigured = false;
  try {
    getOAuth2Client();
    oauthConfigured = true;
  } catch {
    // The rest of the dashboard remains usable without Google configuration.
  }
  return res.json({
    ok: true,
    connected: Boolean(req.user.gmailConnected),
    gmailEmail: req.user.gmailEmail || "",
    consentGivenAt: req.user.gmailConsentGivenAt,
    dailySentCount,
    dailyLimit,
    oauthConfigured,
  });
}

/**
 * GET /api/gmail/connect-url?consent=true
 * Requires explicit user consent before generating the Google OAuth 2.0 URL.
 */
export async function getConnectUrl(req, res, next) {
  try {
    if (req.query.consent !== "true") {
      return res.status(400).json({
        ok: false,
        message: "Please review and accept the email sending consent before connecting Gmail.",
      });
    }

    if (!checkDatabaseReady(res)) return;

    req.user.gmailConsentGivenAt = new Date();
    await req.user.save();

    const authUrl = createGmailAuthUrl(req.user._id);
    return res.json({ ok: true, authUrl });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/gmail/callback
 * Google OAuth 2.0 redirect target: verifies CSRF state, exchanges code, encrypts & stores tokens.
 */
export async function oauthCallback(req, res) {
  res.set("Cache-Control", "no-store");
  res.set("Referrer-Policy", "no-referrer");
  const { code, state, error } = req.query;

  if (error || !code || !state) {
    return res.redirect(`${clientOrigin}/dashboard?tab=gmail&gmail=error`);
  }

  try {
    const userId = verifyOAuthState(String(state));
    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(String(code));
    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const profile = await oauth2.userinfo.get();
    const gmailEmail = String(profile.data.email || "").toLowerCase();

    if (!gmailEmail || !tokens.access_token || !tokens.refresh_token ||
        !tokens.scope?.split(" ").includes("https://www.googleapis.com/auth/gmail.send")) {
      throw new Error("Incomplete Gmail authorization");
    }
    const updates = {
      gmailConnected: true,
      gmailEmail,
      gmailTokenExpiry: tokens.expiry_date || 0,
    };
    if (tokens.access_token) {
      updates.gmailAccessToken = encryptToken(tokens.access_token);
    }
    if (tokens.refresh_token) {
      updates.gmailRefreshToken = encryptToken(tokens.refresh_token);
    }

    const account = await User.findByIdAndUpdate(userId, updates);
    if (!account) throw new Error("Account no longer exists");
    return res.redirect(`${clientOrigin}/dashboard?tab=gmail&gmail=connected`);
  } catch (err) {
    console.error("Gmail OAuth callback failed:", err.message);
    return res.redirect(`${clientOrigin}/dashboard?tab=gmail&gmail=error`);
  }
}

/**
 * POST /api/gmail/disconnect
 * Revokes token (best effort) and removes stored Gmail tokens from MongoDB.
 */
export async function disconnectGmail(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;

    const userWithTokens = await User.findById(req.user._id).select(
      "+gmailAccessToken +gmailRefreshToken"
    );

    if (userWithTokens?.gmailAccessToken && process.env.GOOGLE_CLIENT_ID) {
      try {
        const oauth2Client = getOAuth2Client();
        const token = decryptToken(userWithTokens.gmailAccessToken);
        if (token) await oauth2Client.revokeToken(token);
      } catch {
        // Ignore remote revoke errors; always clear local tokens
      }
    }

    await User.findByIdAndUpdate(req.user._id, {
      gmailConnected: false,
      gmailEmail: "",
      gmailAccessToken: "",
      gmailRefreshToken: "",
      gmailTokenExpiry: 0,
    });

    return res.json({ ok: true, message: "Gmail account disconnected." });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/gmail/send/:applicationId
 * Sends an explicitly approved email via Gmail API after enforcing limits, duplicate & opt-out checks.
 */
export async function sendApprovedEmail(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;

    const user = await User.findById(req.user._id).select(
      "+gmailAccessToken +gmailRefreshToken"
    );

    if (!user?.gmailConnected || !user.gmailEmail) {
      return res.status(400).json({
        ok: false,
        message: "Please connect your Gmail account via Google OAuth 2.0 before sending.",
      });
    }

    const application = await Application.findOne({
      _id: req.params.applicationId,
      userId: user._id,
    });

    if (!application) {
      return res.status(404).json({ ok: false, message: "Application email not found." });
    }
    if (["sent", "opened", "replied", "interview"].includes(application.status)) {
      return res.status(409).json({
        ok: false,
        message: "This application email was already sent. Duplicate send prevented.",
      });
    }
    if (application.status !== "approved") {
      return res.status(400).json({
        ok: false,
        message: "Please review and approve this draft in AI Emails before sending.",
      });
    }

    // Check recipient opt-out list
    const optedOut = await OptOut.findOne({
      userId: user._id,
      email: application.recruiterEmail.toLowerCase(),
    });
    if (optedOut) {
      return res.status(400).json({
        ok: false,
        message: `Blocked: ${application.recruiterEmail} is on your unsubscribe / opt-out list.`,
      });
    }

    // Check daily sending quota
    const today = getUtcDateKey();
    const sentToday = getEffectiveDailyCount(user);
    const dailyLimit = DAILY_LIMITS[user.plan] || DAILY_LIMITS.starter;
    if (sentToday >= dailyLimit) {
      return res.status(429).json({
        ok: false,
        message: `Daily sending limit reached (${dailyLimit}/day for ${user.plan} plan). Try again tomorrow.`,
      });
    }

    const sendResult = await sendViaGmailApi({
      encryptedAccessToken: user.gmailAccessToken,
      encryptedRefreshToken: user.gmailRefreshToken,
      tokenExpiry: user.gmailTokenExpiry,
      fromEmail: user.gmailEmail,
      toEmail: application.recruiterEmail,
      subject: application.subject,
      body: application.body,
    });

    application.status = "sent";
    application.gmailMessageId = sendResult.messageId;
    application.sentAt = new Date();
    await application.save();

    user.dailySentDate = today;
    user.dailySentCount = sentToday + 1;
    if (sendResult.updatedEncryptedAccessToken) {
      user.gmailAccessToken = sendResult.updatedEncryptedAccessToken;
    }
    if (sendResult.updatedExpiry) {
      user.gmailTokenExpiry = sendResult.updatedExpiry;
    }
    await user.save();

    return res.json({
      ok: true,
      message: `Email sent from ${user.gmailEmail} to ${application.recruiterEmail}.`,
      email: application,
      dailySentCount: user.dailySentCount,
      dailyLimit,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/gmail/opt-outs
 */
export async function listOptOuts(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;
    const optOuts = await OptOut.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ ok: true, optOuts });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/gmail/opt-outs
 */
export async function addOptOut(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const reason = String(req.body.reason || "Recipient opted out").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ ok: false, message: "Please enter a valid email address." });
    }
    if (!checkDatabaseReady(res)) return;

    const record = await OptOut.findOneAndUpdate(
      { userId: req.user._id, email },
      { userId: req.user._id, email, reason },
      { new: true, upsert: true }
    );

    return res.status(201).json({ ok: true, message: "Email added to opt-out list.", optOut: record });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/gmail/opt-outs/:id
 */
export async function removeOptOut(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;
    await OptOut.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    return res.json({ ok: true, message: "Removed from opt-out list." });
  } catch (error) {
    next(error);
  }
}
