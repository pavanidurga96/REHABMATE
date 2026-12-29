import { Router } from "express";
import {
  getExerciseById,
  listExercises,
} from "../controllers/exerciseController.js";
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

router.get("/", listExercises);
router.get("/:id", getExerciseById);

export default router;
