import mongoose from "mongoose";
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import Resume from "../models/Resume.js";
import { generatePersonalizedEmail } from "../utils/geminiEmailService.js";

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
 * GET /api/emails
 * Lists all generated drafts and sent outreach emails for the logged-in user.
 */
export async function listEmails(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;

    const emails = await Application.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    return res.json({ ok: true, emails });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/emails/generate
 * Reads candidate's Resume + supplied Job, calls Gemini API, and saves a reviewable draft.
 */
export async function generateDraft(req, res, next) {
  try {
    const { jobId } = req.body;
    if (!jobId) {
      return res.status(400).json({ ok: false, message: "Please select a job first." });
    }

    if (!checkDatabaseReady(res)) return;

    const [job, resume, existing] = await Promise.all([
      Job.findOne({ _id: jobId, userId: req.user._id }),
      Resume.findOne({ userId: req.user._id }),
      Application.findOne({ userId: req.user._id, jobId }),
    ]);

    if (!job) {
      return res.status(404).json({ ok: false, message: "Job opportunity not found." });
    }
    if (!resume) {
      return res.status(400).json({
        ok: false,
        message: "Please upload or save your resume profile first before generating AI emails.",
      });
    }
    if (existing && !["draft", "approved"].includes(existing.status)) {
      return res.status(409).json({
        ok: false,
        message: "An email for this job has already been sent. Duplicate outreach is blocked.",
      });
    }

    const aiResult = await generatePersonalizedEmail({
      resume,
      job,
      user: req.user,
    });

    const draft = await Application.findOneAndUpdate(
      { userId: req.user._id, jobId: job._id },
      {
        userId: req.user._id,
        jobId: job._id,
        jobTitle: job.title,
        company: job.company,
        recruiterEmail: job.recruiterEmail,
        category: job.category,
        matchedSkills: aiResult.matchedSkills,
        groundingNote: aiResult.groundingNote,
        subject: aiResult.subject,
        body: aiResult.body,
        status: "draft",
      },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(201).json({
      ok: true,
      message: "Personalized draft generated. Review and edit before approving.",
      email: draft,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/emails/:id
 * Saves user edits to subject/body and optionally marks draft as "approved" for sending.
 */
export async function updateDraft(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;

    const existing = await Application.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!existing) {
      return res.status(404).json({ ok: false, message: "Email draft not found." });
    }
    if (!["draft", "approved"].includes(existing.status)) {
      return res.status(400).json({
        ok: false,
        message: "Sent emails can no longer be edited.",
      });
    }

    const subject = String(req.body.subject ?? existing.subject).trim();
    const body = String(req.body.body ?? existing.body).trim();
    const nextStatus = req.body.status === "approved" ? "approved" : "draft";

    if (!subject || body.length < 20) {
      return res.status(400).json({
        ok: false,
        message: "Subject and email body (min 20 characters) are required.",
      });
    }

    existing.subject = subject;
    existing.body = body;
    existing.status = nextStatus;
    await existing.save();

    return res.json({
      ok: true,
      message:
        nextStatus === "approved"
          ? "Email approved and ready to send via Gmail."
          : "Draft changes saved.",
      email: existing,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/emails/:id
 * Deletes an unsent draft.
 */
export async function deleteDraft(req, res, next) {
  try {
    if (!checkDatabaseReady(res)) return;

    const deleted = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
      status: { $in: ["draft", "approved"] },
    });

    if (!deleted) {
      return res.status(404).json({
        ok: false,
        message: "Unsent draft not found (sent records cannot be deleted).",
      });
    }

    return res.json({ ok: true, message: "Draft deleted." });
  } catch (error) {
    next(error);
  }
}
