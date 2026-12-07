import { Router } from "express";
import {
  getOverview,
  updateApplicationStatus,
  updateCategories,
} from "../controllers/dashboardController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
router.use(requireAuth);

router.get("/overview", getOverview);
router.put("/categories", updateCategories);
router.patch("/applications/:id/status", updateApplicationStatus);

export default router;
