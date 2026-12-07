import mongoose from "mongoose";

export const JOB_CATEGORIES = [
  "Software Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "AI/ML Engineer",
  "Product & UI/UX",
  "Marketing & Growth",
];

const jobSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      maxlength: 120,
    },
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: 120,
    },
    recruiterEmail: {
      type: String,
      required: [true, "Recruiter email is required"],
      trim: true,
      lowercase: true,
    },
    category: {
      type: String,
      enum: JOB_CATEGORIES,
      default: "Software Developer",
    },
    location: {
      type: String,
      trim: true,
      default: "Remote / Hybrid",
    },
    description: {
      type: String,
      required: [true, "Job description is required"],
      trim: true,
      maxlength: 6000,
    },
    source: {
      type: String,
      enum: ["manual", "api"],
      default: "manual",
    },
  },
  { timestamps: true }
);

const Job = mongoose.model("Job", jobSchema);
export default Job;
