import { Router } from "express";
import {
  createConnectionRequest,
  getConnectedPatientDetails,
  getPhysioConnections,
  searchPatientByEmail,
} from "../controllers/connectionController.js";
import { getPhysioDashboard } from "../controllers/dashboardController.js";
import {
  requireActiveAccount,
  requireAuth,
  requireRole,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth, requireRole("physiotherapist"), requireActiveAccount);

router.get("/dashboard", getPhysioDashboard);
router.get("/patients/search", searchPatientByEmail);
router.get("/patients/:patientId", getConnectedPatientDetails);
router.get("/connections", getPhysioConnections);
router.post("/connections", createConnectionRequest);

export default router;
