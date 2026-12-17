import mongoose from "mongoose";
import User from "../models/User.js";
import { verifyAuthToken } from "../utils/jwt.js";

/**
 * Middleware that protects private routes by verifying the Bearer JWT.
 */
export async function requireAuth(req, res, next) {
  let payload;
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        ok: false,
        message: "Authentication required. Please log in.",
      });
    }

    const token = authHeader.slice(7).trim();
    payload = verifyAuthToken(token);

  } catch (error) {
    return res.status(401).json({
      ok: false,
      message: "Invalid or expired session. Please log in again.",
    });
  }

  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        ok: false,
        message: "Database is not connected yet. Configure MONGO_URI in server/.env.",
      });
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({
        ok: false,
        message: "Account no longer exists. Please log in again.",
      });
    }

    req.user = user;
    next();
  } catch {
    return res.status(503).json({ ok: false, message: "Session lookup unavailable. Please retry." });
  }
}
