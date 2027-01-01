import { Router } from "express";
import {
  createAssessment,
  getAssessmentById,
  updateAssessment,
} from "../controllers/assessmentController.js";
import {
  requireActiveAccount,
  requireAuth,
  requireRole,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth, requireActiveAccount);

router.post("/", requireRole("physiotherapist"), createAssessment);
router.get(
  "/:id",
  requireRole("patient", "physiotherapist"),
  getAssessmentById
);
router.patch("/:id", requireRole("physiotherapist"), updateAssessment);

export default router;
