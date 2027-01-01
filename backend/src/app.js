import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import {
  errorHandler,
  notFoundHandler,
} from "./middleware/errorMiddleware.js";
import assessmentRoutes from "./routes/assessmentRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import connectionRoutes from "./routes/connectionRoutes.js";
import exerciseRoutes from "./routes/exerciseRoutes.js";
import patientRecordRoutes from "./routes/patientRecordRoutes.js";
import patientRoutes from "./routes/patientRoutes.js";
import physioRoutes from "./routes/physioRoutes.js";
import planRoutes from "./routes/planRoutes.js";

export function createApp() {
  const app = express();

  const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests with no origin (server-to-server, curl, tests) or allow-listed origins
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Origin not allowed by CORS."));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: "16kb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    return res.status(dbReady ? 200 : 503).json({
      status: dbReady ? "ok" : "degraded",
      database: dbReady ? "connected" : "disconnected",
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/patient", patientRoutes);
  app.use("/api/patients", patientRecordRoutes);
  app.use("/api/physio", physioRoutes);
  app.use("/api/connections", connectionRoutes);
  app.use("/api/exercises", exerciseRoutes);
  app.use("/api/assessments", assessmentRoutes);
  app.use("/api/assignments", assignmentRoutes);
  app.use("/api/plans", planRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
