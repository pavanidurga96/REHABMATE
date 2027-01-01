import { Router } from "express";
import {
  createPlan,
  getPlanById,
  updatePlan,
  updatePlanStatus,
} from "../controllers/planController.js";
import {
  requireActiveAccount,
  requireAuth,
  requireRole,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth, requireActiveAccount);

router.post("/", requireRole("physiotherapist"), createPlan);
router.get("/:id", requireRole("patient", "physiotherapist"), getPlanById);
router.patch("/:id", requireRole("physiotherapist"), updatePlan);
router.patch("/:id/status", requireRole("physiotherapist"), updatePlanStatus);

export default router;
