import { Router } from "express";
import { getMyResume, updateMyResume, uploadResume } from "../controllers/resumeController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { handlePdfUpload } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", getMyResume);
router.post("/upload", handlePdfUpload, uploadResume);
router.put("/", updateMyResume);

export default router;
