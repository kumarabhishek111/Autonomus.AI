import mongoose from "mongoose";

const optOutSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    reason: {
      type: String,
      trim: true,
      default: "Recipient requested no further outreach",
    },
  },
  { timestamps: true }
);

optOutSchema.index({ userId: 1, email: 1 }, { unique: true });

const OptOut = mongoose.model("OptOut", optOutSchema);
export default OptOut;
