import { Router } from "express";
import {
  deleteDraft,
  generateDraft,
  listEmails,
  updateDraft,
} from "../controllers/emailController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
router.use(requireAuth);

router.get("/", listEmails);
router.post("/generate", generateDraft);
router.put("/:id", updateDraft);
router.delete("/:id", deleteDraft);

export default router;
