import { Router } from "express";
import {
  addOptOut,
  disconnectGmail,
  getConnectUrl,
  getGmailStatus,
  listOptOuts,
  oauthCallback,
  removeOptOut,
  sendApprovedEmail,
} from "../controllers/gmailController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

// Google redirects here directly, so this route validates the signed OAuth state token
router.get("/callback", oauthCallback);

// All other Gmail endpoints require a valid user JWT
router.use(requireAuth);
router.get("/status", getGmailStatus);
router.get("/connect-url", getConnectUrl);
router.post("/disconnect", disconnectGmail);
router.post("/send/:applicationId", sendApprovedEmail);
router.get("/opt-outs", listOptOuts);
router.post("/opt-outs", addOptOut);
router.delete("/opt-outs/:id", removeOptOut);

export default router;
