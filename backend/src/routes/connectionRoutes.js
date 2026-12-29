import { Router } from "express";
import { removeConnection } from "../controllers/connectionController.js";
import {
  requireActiveAccount,
  requireAuth,
  requireRole,
} from "../middleware/authMiddleware.js";

const router = Router();

router.delete(
  "/:id",
  requireAuth,
  requireRole("patient", "physiotherapist"),
  requireActiveAccount,
  removeConnection
);

export default router;
