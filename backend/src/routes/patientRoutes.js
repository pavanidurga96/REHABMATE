import { Router } from "express";
import { getPatientDashboard } from "../controllers/dashboardController.js";
import {
  requireActiveAccount,
  requireAuth,
  requireRole,
} from "../middleware/authMiddleware.js";

const router = Router();

router.get(
  "/dashboard",
  requireAuth,
  requireRole("patient"),
  requireActiveAccount,
  getPatientDashboard
);

export default router;
