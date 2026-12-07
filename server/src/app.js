import express from "express";
import cors from "cors";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import emailRoutes from "./routes/emailRoutes.js";
import gmailRoutes from "./routes/gmailRoutes.js";

const app = express();

// Hide Express fingerprint header
app.disable("x-powered-by");

// Basic security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// Allow requests from our React client (supports comma-separated origins in CLIENT_URL)
const allowedOrigins = (process.env.CLIENT_URL || "https://autonomus-ai-tan.vercel.app/")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

// Parse incoming JSON request bodies (with 2 MB safety limit)
app.use(express.json({ limit: "2mb" }));

// API routes
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/emails", emailRoutes);
app.use("/api/gmail", gmailRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ ok: false, message: `Route not found: ${req.originalUrl}` });
});

// Central error handler (handles malformed JSON & unexpected errors safely)
app.use((err, req, res, next) => {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ ok: false, message: "Invalid JSON payload." });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  return res.status(status).json({
    ok: false,
    message: err.message || "Internal server error",
  });
});

export default app;
