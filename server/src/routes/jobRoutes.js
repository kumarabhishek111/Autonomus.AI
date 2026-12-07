import { Router } from "express";
import { createJob, deleteJob, listJobs } from "../controllers/jobController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
router.use(requireAuth);

router.get("/", listJobs);
router.post("/", createJob);
router.delete("/:id", deleteJob);

export default router;
