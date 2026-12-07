import mongoose from "mongoose";
import Job, { JOB_CATEGORIES } from "../models/Job.js";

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
 * GET /api/jobs
 * Lists jobs created/imported by the authenticated user.
 */
export async function listJobs(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;

    const filter = { userId: req.user._id };
    if (req.query.category && JOB_CATEGORIES.includes(req.query.category)) {
      filter.category = req.query.category;
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json({ ok: true, jobs, categories: JOB_CATEGORIES });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/jobs
 * Validates and saves a manually entered job opportunity.
 */
export async function createJob(req, res, next) {
  try {
    const title = String(req.body.title || "").trim();
    const company = String(req.body.company || "").trim();
    const recruiterEmail = String(req.body.recruiterEmail || "").trim().toLowerCase();
    const category = JOB_CATEGORIES.includes(req.body.category)
      ? req.body.category
      : "Software Developer";
    const location = String(req.body.location || "Remote / Hybrid").trim();
    const description = String(req.body.description || "").trim();

    if (title.length < 2 || company.length < 2) {
      return res.status(400).json({
        ok: false,
        message: "Job title and company name are required.",
      });
    }
    if (!EMAIL_REGEX.test(recruiterEmail)) {
      return res.status(400).json({
        ok: false,
        message: "Please enter a valid recruiter email address.",
      });
    }
    if (description.length < 20) {
      return res.status(400).json({
        ok: false,
        message: "Please enter a job description (at least 20 characters) for AI matching.",
      });
    }

    if (!checkDatabaseReady(res)) return;

    const job = await Job.create({
      userId: req.user._id,
      title,
      company,
      recruiterEmail,
      category,
      location,
      description,
      source: "manual",
    });

    return res.status(201).json({
      ok: true,
      message: "Job opportunity added.",
      job,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/jobs/:id
 * Removes a job belonging to the authenticated user.
 */
export async function deleteJob(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;

    const deleted = await Job.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ ok: false, message: "Job not found." });
    }

    return res.json({ ok: true, message: "Job removed." });
  } catch (error) {
    next(error);
  }
}
