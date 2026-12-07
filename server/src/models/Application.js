import mongoose from "mongoose";

export const APPLICATION_STATUSES = [
  "draft",
  "approved",
  "sent",
  "opened",
  "replied",
  "interview",
];

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    jobTitle: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    recruiterEmail: { type: String, required: true, trim: true, lowercase: true },
    category: { type: String, default: "Software Developer" },
    matchedSkills: { type: [String], default: [] },
    groundingNote: { type: String, default: "" },
    subject: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "draft",
    },
    trackingSupported: { type: Boolean, default: false },
    gmailMessageId: { type: String, default: "" },
    sentAt: { type: Date, default: null },
    openedAt: { type: Date, default: null },
    repliedAt: { type: Date, default: null },
    interviewAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Prevent duplicate applications to the same job by the same user
applicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });

const Application = mongoose.model("Application", applicationSchema);
export default Application;
