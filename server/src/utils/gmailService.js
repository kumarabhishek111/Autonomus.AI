import { google } from "googleapis";
import { googleRedirectUri } from "../config/origins.js";
import jwt from "jsonwebtoken";
import { decryptToken, encryptToken } from "./tokenCrypto.js";

const GMAIL_SCOPES = [
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/userinfo.email",
];

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is missing in server/.env");
  return secret;
}

export function getOAuth2Client() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  let redirectUri;
  try {
    redirectUri = googleRedirectUri();
  } catch {
    throw Object.assign(new Error("Invalid GOOGLE_REDIRECT_URI on the API server."), { status: 503 });
  }

  if (!clientId || !clientSecret || !process.env.JWT_SECRET) {
    const err = new Error(
      "Google OAuth is not configured on the API server."
    );
    err.status = 503;
    throw err;
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

/**
 * Signs a short-lived CSRF protection state token binding the OAuth flow to userId.
 */
export function signOAuthState(userId) {
  return jwt.sign({ sub: String(userId), purpose: "gmail_oauth" }, getJwtSecret(), {
    expiresIn: "10m",
  });
}

export function verifyOAuthState(stateToken) {
  const payload = jwt.verify(stateToken, getJwtSecret());
  if (payload.purpose !== "gmail_oauth" || !payload.sub) {
    throw new Error("Invalid OAuth state parameter.");
  }
  return payload.sub;
}

export function createGmailAuthUrl(userId) {
  const oauth2Client = getOAuth2Client();
  const state = signOAuthState(userId);

  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: GMAIL_SCOPES,
    state,
  });
}

function sanitizeHeader(value) {
  return String(value || "").replace(/[\r\n]+/g, " ").trim();
}

/**
 * Builds an RFC 2822 UTF-8 MIME email encoded as URL-safe base64 for the Gmail API.
 */
export function buildRawMimeMessage({ fromEmail, toEmail, subject, body }) {
  const safeFrom = sanitizeHeader(fromEmail);
  const safeTo = sanitizeHeader(toEmail);
  const safeSubject = sanitizeHeader(subject);

  const lines = [
    `From: ${safeFrom}`,
    `To: ${safeTo}`,
    `Subject: =?UTF-8?B?${Buffer.from(safeSubject, "utf8").toString("base64")}?=`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: 8bit",
    "",
    String(body || ""),
  ];

  return Buffer.from(lines.join("\r\n"), "utf8").toString("base64url");
}

/**
 * Sends an approved email via the authenticated user's Gmail account using Google OAuth 2.0.
 */
export async function sendViaGmailApi({
  encryptedAccessToken,
  encryptedRefreshToken,
  tokenExpiry,
  fromEmail,
  toEmail,
  subject,
  body,
}) {
  const oauth2Client = getOAuth2Client();
  const accessToken = decryptToken(encryptedAccessToken);
  const refreshToken = decryptToken(encryptedRefreshToken);

  if (!refreshToken && !accessToken) {
    const err = new Error("Gmail authorization is missing or revoked. Please reconnect Gmail.");
    err.status = 401;
    throw err;
  }

  oauth2Client.setCredentials({
    access_token: accessToken || undefined,
    refresh_token: refreshToken || undefined,
    expiry_date: tokenExpiry || undefined,
  });

  const gmail = google.gmail({ version: "v1", auth: oauth2Client });
  const raw = buildRawMimeMessage({ fromEmail, toEmail, subject, body });

  const result = await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw },
  });

  const creds = oauth2Client.credentials;
  return {
    messageId: result.data.id || "",
    updatedEncryptedAccessToken: creds.access_token ? encryptToken(creds.access_token) : null,
    updatedExpiry: creds.expiry_date || null,
  };
}
