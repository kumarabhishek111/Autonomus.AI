import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [80, "Full name cannot exceed 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    plan: {
      type: String,
      enum: ["starter", "pro", "enterprise"],
      default: "starter",
    },
    jobCategories: {
      type: [String],
      default: [],
    },
    gmailConnected: {
      type: Boolean,
      default: false,
    },
    gmailEmail: {
      type: String,
      default: "",
    },
    gmailAccessToken: {
      type: String,
      select: false,
      default: "",
    },
    gmailRefreshToken: {
      type: String,
      select: false,
      default: "",
    },
    gmailTokenExpiry: {
      type: Number,
      default: 0,
    },
    gmailConsentGivenAt: {
      type: Date,
      default: null,
    },
    dailySentCount: {
      type: Number,
      default: 0,
    },
    dailySentDate: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id,
    fullName: this.fullName,
    email: this.email,
    plan: this.plan,
    jobCategories: this.jobCategories,
    gmailConnected: this.gmailConnected,
    gmailEmail: this.gmailEmail,
    createdAt: this.createdAt,
  };
};

const User = mongoose.model("User", userSchema);
export default User;
