import mongoose from "mongoose";
import Application, { APPLICATION_STATUSES } from "../models/Application.js";
import Job, { JOB_CATEGORIES } from "../models/Job.js";
import Resume from "../models/Resume.js";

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
 * GET /api/dashboard/overview
 * Aggregates real application metrics, recent activity, resume status, and Gmail status.
 */
export async function getOverview(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;

    const userId = req.user._id;
    const [applications, resume, jobsCount] = await Promise.all([
      Application.find({ userId }).sort({ updatedAt: -1 }).limit(100),
      Resume.findOne({ userId }).select("fileName skills updatedAt"),
      Job.countDocuments({ userId }),
    ]);

    const sentStatuses = new Set(["sent", "opened", "replied", "interview"]);
    const totalApplications = applications.length;
    const emailsSent = applications.filter((a) => sentStatuses.has(a.status)).length;
    const emailsOpened = applications.filter(
      (a) => a.trackingSupported && (a.status === "opened" || a.openedAt)
    ).length;
    const recruiterReplies = applications.filter(
      (a) => a.status === "replied" || a.status === "interview" || a.repliedAt
    ).length;
    const interviews = applications.filter(
      (a) => a.status === "interview" || a.interviewAt
    ).length;
    const interviewRate =
      emailsSent > 0 ? Math.round((interviews / emailsSent) * 100) : 0;

    return res.json({
      ok: true,
      stats: {
        totalApplications,
        emailsSent,
        emailsOpened,
        recruiterReplies,
        interviews,
        interviewRate,
        jobsSaved: jobsCount,
        openTrackingNote: "Counts tracked opens only where supported",
      },
      recentActivity: applications.slice(0, 5),
      applicationHistory: applications,
      availableCategories: JOB_CATEGORIES,
      selectedCategories: req.user.jobCategories || [],
      resumeStatus: resume
        ? {
            uploaded: true,
            fileName: resume.fileName,
            skillsCount: resume.skills?.length || 0,
            updatedAt: resume.updatedAt,
          }
        : { uploaded: false, fileName: "", skillsCount: 0 },
      gmailStatus: {
        connected: Boolean(req.user.gmailConnected),
        gmailEmail: req.user.gmailEmail || "",
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/dashboard/categories
 * Saves the user's selected target job categories.
 */
export async function updateCategories(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;

    const incoming = Array.isArray(req.body.categories) ? req.body.categories : [];
    const validCategories = [...new Set(incoming.filter((c) => JOB_CATEGORIES.includes(c)))];

    req.user.jobCategories = validCategories;
    await req.user.save();

    return res.json({
      ok: true,
      message: "Job categories updated.",
      selectedCategories: req.user.jobCategories,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/dashboard/applications/:id/status
 * Allows user to update tracking status (e.g., replied or interview scheduled).
 */
export async function updateApplicationStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid application status.",
      });
    }

    if (!checkDatabaseReady(res)) return;

    const updates = { status };
    if (status === "replied") updates.repliedAt = new Date();
    if (status === "interview") updates.interviewAt = new Date();

    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true }
    );

    if (!application) {
      return res.status(404).json({ ok: false, message: "Application not found." });
    }

    return res.json({
      ok: true,
      message: `Status updated to ${status}.`,
      application,
    });
  } catch (error) {
    next(error);
  }
}
