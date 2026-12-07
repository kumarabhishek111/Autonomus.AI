import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import { signAuthToken } from "../utils/jwt.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

/**
 * POST /api/auth/register
 * Validates input, hashes password with bcrypt, creates User, returns JWT.
 */
export async function register(req, res, next) {
  try {
    const fullName = String(req.body.fullName || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    // Input validation
    if (fullName.length < 2) {
      return res.status(400).json({
        ok: false,
        message: "Full name must be at least 2 characters.",
      });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        ok: false,
        message: "Please enter a valid email address.",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        ok: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    if (!checkDatabaseReady(res)) return;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({
        ok: false,
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      fullName,
      email,
      passwordHash,
    });

    const token = signAuthToken(user._id);

    return res.status(201).json({
      ok: true,
      message: "Account created successfully.",
      token,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/login
 * Verifies email + password hash and issues a JWT.
 */
export async function login(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!EMAIL_REGEX.test(email) || !password) {
      return res.status(400).json({
        ok: false,
        message: "Please enter a valid email and password.",
      });
    }

    if (!checkDatabaseReady(res)) return;

    // Explicitly select passwordHash because User schema sets select: false
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        ok: false,
        message: "Invalid email or password.",
      });
    }

    const token = signAuthToken(user._id);

    return res.json({
      ok: true,
      message: "Signed in successfully.",
      token,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's safe profile.
 */
export function getMe(req, res) {
  return res.json({
    ok: true,
    user: req.user.toSafeJSON(),
  });
}

/**
 * POST /api/auth/logout
 * Stateless JWT logout acknowledgement (client clears stored token).
 */
export function logout(req, res) {
  return res.json({
    ok: true,
    message: "Logged out successfully.",
  });
}
