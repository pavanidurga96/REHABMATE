import { Router } from "express";
import { getPhysioDashboard } from "../controllers/dashboardController.js";
import {
  requireActiveAccount,
  requireAuth,
  requireRole,
} from "../middleware/authMiddleware.js";

const router = Router();

router.get(
  "/dashboard",
  requireAuth,
  requireRole("physiotherapist"),
  requireActiveAccount,
  getPhysioDashboard
);

export default router;
