import { Router } from "express";
import { listPatientAssessments } from "../controllers/assessmentController.js";
import { listAssignmentsForPatient } from "../controllers/assignmentController.js";
import { listPatientPlans } from "../controllers/planController.js";
import {
  requireActiveAccount,
  requireAuth,
  requireRole,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(
  requireAuth,
  requireRole("patient", "physiotherapist"),
  requireActiveAccount
);

router.get("/:patientId/assessments", listPatientAssessments);
router.get("/:patientId/plans", listPatientPlans);
router.get("/:patientId/assignments", listAssignmentsForPatient);

export default router;
