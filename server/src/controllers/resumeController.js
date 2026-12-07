import mongoose from "mongoose";
import Resume from "../models/Resume.js";
import { extractTextFromPdfBuffer, parseResumeText } from "../utils/resumeParser.js";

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
 * POST /api/resume/upload
 * Accepts multipart/form-data with field "resume" (.pdf), parses fields, and saves to MongoDB.
 */
export async function uploadResume(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        ok: false,
        message: "Please select a PDF resume file to upload.",
      });
    }

    if (!checkDatabaseReady(res)) return;

    const rawText = await extractTextFromPdfBuffer(req.file.buffer);
    if (!rawText || rawText.length < 20) {
      return res.status(400).json({
        ok: false,
        message: "Could not extract readable text from this PDF. Try a text-based PDF resume.",
      });
    }

    const parsed = parseResumeText(rawText, req.user.fullName, req.user.email);

    const resume = await Resume.findOneAndUpdate(
      { userId: req.user._id },
      {
        userId: req.user._id,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        rawText: rawText.slice(0, 15000),
        ...parsed,
      },
      { new: true, upsert: true, runValidators: true }
    );

    return res.json({
      ok: true,
      message: "Resume uploaded and parsed successfully.",
      resume,
    });
  } catch (error) {
    if (/Invalid PDF/i.test(error.message)) {
      return res.status(400).json({ ok: false, message: error.message });
    }
    next(error);
  }
}

/**
 * GET /api/resume
 * Returns the authenticated user's saved resume profile (or null if none yet).
 */
export async function getMyResume(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;

    const resume = await Resume.findOne({ userId: req.user._id });
    return res.json({
      ok: true,
      resume: resume || null,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/resume
 * Saves user edits to extracted contact info, skills, education, experience, and summary.
 */
export async function updateMyResume(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;

    const { summary, contact, skills, education, experience } = req.body;

    const cleanSkills = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean).slice(0, 40)
      : [];

    const resume = await Resume.findOneAndUpdate(
      { userId: req.user._id },
      {
        ...(typeof summary === "string" ? { summary: summary.trim().slice(0, 1000) } : {}),
        ...(contact && typeof contact === "object"
          ? {
              contact: {
                fullName: String(contact.fullName || "").trim(),
                email: String(contact.email || "").trim(),
                phone: String(contact.phone || "").trim(),
                location: String(contact.location || "").trim(),
                linkedin: String(contact.linkedin || "").trim(),
                github: String(contact.github || "").trim(),
                portfolio: String(contact.portfolio || "").trim(),
              },
            }
          : {}),
        ...(Array.isArray(skills) ? { skills: cleanSkills } : {}),
        ...(Array.isArray(education) ? { education: education.slice(0, 8) } : {}),
        ...(Array.isArray(experience) ? { experience: experience.slice(0, 10) } : {}),
      },
      { new: true, upsert: true, runValidators: true }
    );

    return res.json({
      ok: true,
      message: "Resume profile saved.",
      resume,
    });
  } catch (error) {
    next(error);
  }
}
