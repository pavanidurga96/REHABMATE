import { Router } from "express";
import {
  getPatientAssignmentById,
  listPatientAssignments,
} from "../controllers/assignmentController.js";
import {
  acceptConnectionRequest,
  getPatientConnectionRequests,
  getPatientConnections,
  rejectConnectionRequest,
} from "../controllers/connectionController.js";
import { getPatientDashboard } from "../controllers/dashboardController.js";
import {
  requireActiveAccount,
  requireAuth,
  requireRole,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth, requireRole("patient"), requireActiveAccount);

router.get("/dashboard", getPatientDashboard);
router.get("/connections/requests", getPatientConnectionRequests);
router.get("/connections", getPatientConnections);
router.get("/assignments", listPatientAssignments);
router.get("/assignments/:id", getPatientAssignmentById);
router.patch("/connections/:id/accept", acceptConnectionRequest);
router.patch("/connections/:id/reject", rejectConnectionRequest);

export default router;
