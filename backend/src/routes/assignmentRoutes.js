import { Router } from "express";
import {
  createAssignment,
  getAssignmentById,
  updateAssignment,
  updateAssignmentStatus,
} from "../controllers/assignmentController.js";
import {
  requireActiveAccount,
  requireAuth,
  requireRole,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth, requireActiveAccount);

router.post("/", requireRole("physiotherapist"), createAssignment);
router.get(
  "/:id",
  requireRole("patient", "physiotherapist"),
  getAssignmentById
);
router.patch("/:id", requireRole("physiotherapist"), updateAssignment);
router.patch(
  "/:id/status",
  requireRole("physiotherapist"),
  updateAssignmentStatus
);

export default router;
