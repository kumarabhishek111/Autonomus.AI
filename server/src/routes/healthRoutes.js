import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/health", (req, res) => {
  const dbStates = ["disconnected", "connected", "connecting", "disconnecting"];
  const database = dbStates[mongoose.connection.readyState] || "unknown";

  res.json({
    ok: true,
    service: "Autonomus.AI API",
    database,
    timestamp: new Date().toISOString(),
  });
});

export default router;
