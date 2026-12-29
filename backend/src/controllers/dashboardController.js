import { PatientConnection } from "../models/PatientConnection.js";
import { maskEmail } from "../utils/validation.js";

export async function getPatientDashboard(req, res, next) {
  try {
    const user = req.user.toJSON();

    const connections = await PatientConnection.find({
      patientId: req.user._id,
      status: { $in: ["pending", "accepted"] },
    })
      .sort({ updatedAt: -1 })
      .populate("physiotherapistId", "fullName accountStatus physioProfile");

    const pendingRequests = [];
    const connectedPhysiotherapists = [];

    for (const conn of connections) {
      if (
        !conn.physiotherapistId ||
        conn.physiotherapistId.accountStatus !== "active"
      ) {
        continue;
      }

      const physioSummary = {
        id: conn.physiotherapistId._id.toString(),
        fullName: conn.physiotherapistId.fullName,
        specialization:
          conn.physiotherapistId.physioProfile?.specialization || "",
        clinicName: conn.physiotherapistId.physioProfile?.clinicName || "",
      };

      if (conn.status === "pending") {
        pendingRequests.push({
          connectionId: conn._id.toString(),
          requestedAt: conn.requestedAt,
          physiotherapist: physioSummary,
        });
      } else if (conn.status === "accepted") {
        connectedPhysiotherapists.push({
          connectionId: conn._id.toString(),
          connectedAt: conn.respondedAt || conn.updatedAt,
          physiotherapist: physioSummary,
        });
      }
    }

    return res.status(200).json({
      welcome: {
        fullName: user.fullName,
        accountStatus: user.accountStatus,
        role: user.role,
      },
      profileSummary: {
        fullName: user.fullName,
        email: user.email,
        ageGroup: user.patientProfile?.ageGroup || "",
        rehabFocus: user.patientProfile?.rehabFocus || "",
        memberSince: user.createdAt,
      },
      pendingRequests,
      connectedPhysiotherapists,
      assignedExercises: [],
      recentSessions: [],
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPhysioDashboard(req, res, next) {
  try {
    const user = req.user.toJSON();

    const connections = await PatientConnection.find({
      physiotherapistId: req.user._id,
      status: { $in: ["accepted", "pending"] },
    })
      .sort({ updatedAt: -1 })
      .populate("patientId", "fullName email accountStatus patientProfile");

    const patients = [];
    const pendingRequests = [];

    for (const conn of connections) {
      if (!conn.patientId || conn.patientId.accountStatus !== "active") continue;

      if (conn.status === "accepted") {
        patients.push({
          connectionId: conn._id.toString(),
          patientId: conn.patientId._id.toString(),
          fullName: conn.patientId.fullName,
          email: conn.patientId.email,
          maskedEmail: maskEmail(conn.patientId.email),
          ageGroup: conn.patientId.patientProfile?.ageGroup || "",
          rehabFocus: conn.patientId.patientProfile?.rehabFocus || "",
          connectedAt: conn.respondedAt || conn.updatedAt,
        });
      } else if (conn.status === "pending") {
        pendingRequests.push({
          connectionId: conn._id.toString(),
          patientId: conn.patientId._id.toString(),
          fullName: conn.patientId.fullName,
          maskedEmail: maskEmail(conn.patientId.email),
          rehabFocus: conn.patientId.patientProfile?.rehabFocus || "",
          requestedAt: conn.requestedAt,
        });
      }
    }

    return res.status(200).json({
      welcome: {
        fullName: user.fullName,
        accountStatus: user.accountStatus,
        role: user.role,
        specialization: user.physioProfile?.specialization || "",
        clinicName: user.physioProfile?.clinicName || "",
      },
      patients,
      pendingRequests,
      assignmentSection: {
        enabled: false,
        plannedPhase: "Phase 4",
        message:
          "Exercise assignment and prescription tools will be enabled in Phase 4 using your connected patients and the Exercise Library.",
      },
    });
  } catch (err) {
    return next(err);
  }
}
