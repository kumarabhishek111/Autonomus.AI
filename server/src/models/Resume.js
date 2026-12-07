import mongoose from "mongoose";

const educationItemSchema = new mongoose.Schema(
  {
    degree: { type: String, trim: true, default: "" },
    institution: { type: String, trim: true, default: "" },
    year: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const experienceItemSchema = new mongoose.Schema(
  {
    role: { type: String, trim: true, default: "" },
    company: { type: String, trim: true, default: "" },
    duration: { type: String, trim: true, default: "" },
    highlights: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    fileName: { type: String, trim: true, default: "" },
    fileSize: { type: Number, default: 0 },
    rawText: { type: String, default: "" },
    summary: { type: String, trim: true, default: "" },
    contact: {
      fullName: { type: String, trim: true, default: "" },
      email: { type: String, trim: true, default: "" },
      phone: { type: String, trim: true, default: "" },
      location: { type: String, trim: true, default: "" },
      linkedin: { type: String, trim: true, default: "" },
      github: { type: String, trim: true, default: "" },
      portfolio: { type: String, trim: true, default: "" },
    },
    skills: { type: [String], default: [] },
    education: { type: [educationItemSchema], default: [] },
    experience: { type: [experienceItemSchema], default: [] },
  },
  { timestamps: true }
);

const Resume = mongoose.model("Resume", resumeSchema);
export default Resume;
