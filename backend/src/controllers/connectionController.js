import { PatientConnection } from "../models/PatientConnection.js";
import { User } from "../models/User.js";
import {
  isValidEmail,
  isValidObjectId,
  maskEmail,
  normalizeEmail,
} from "../utils/validation.js";

function formatPhysioSummary(physioUser) {
  if (!physioUser) return null;
  return {
    id: physioUser._id.toString(),
    fullName: physioUser.fullName,
    specialization: physioUser.physioProfile?.specialization || "",
    clinicName: physioUser.physioProfile?.clinicName || "",
  };
}

function formatAcceptedPatientSummary(patientUser, connection) {
  return {
    connectionId: connection._id.toString(),
    patientId: patientUser._id.toString(),
    fullName: patientUser.fullName,
    email: patientUser.email,
    maskedEmail: maskEmail(patientUser.email),
    ageGroup: patientUser.patientProfile?.ageGroup || "",
    rehabFocus: patientUser.patientProfile?.rehabFocus || "",
    connectedAt: connection.respondedAt || connection.updatedAt,
  };
}

function formatPendingPatientSummary(patientUser, connection) {
  return {
    connectionId: connection._id.toString(),
    patientId: patientUser._id.toString(),
    fullName: patientUser.fullName,
    maskedEmail: maskEmail(patientUser.email),
    rehabFocus: patientUser.patientProfile?.rehabFocus || "",
    requestedAt: connection.requestedAt,
    status: connection.status,
  };
}

export async function searchPatientByEmail(req, res, next) {
  try {
    const email = normalizeEmail(req.query.email);
    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "Please enter a valid patient email address to search.",
      });
    }

    const patient = await User.findOne({
      email,
      role: "patient",
      accountStatus: "active",
    }).select("fullName email patientProfile.rehabFocus");

    if (!patient) {
      return res.status(200).json({
        patient: null,
        message: "No active patient account found for that email address.",
      });
    }

    const existingConnection = await PatientConnection.findOne({
      physiotherapistId: req.user._id,
      patientId: patient._id,
      status: { $in: ["pending", "accepted"] },
    }).select("status requestedAt respondedAt");

    return res.status(200).json({
      patient: {
        id: patient._id.toString(),
        fullName: patient.fullName,
        maskedEmail: maskEmail(patient.email),
        rehabFocus: patient.patientProfile?.rehabFocus || "",
        connectionStatus: existingConnection?.status || "none",
        connectionId: existingConnection?._id.toString() || null,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createConnectionRequest(req, res, next) {
  try {
    const { patientId } = req.body || {};
    if (!isValidObjectId(patientId)) {
      return res.status(400).json({
        message: "A valid patientId is required.",
      });
    }

    if (req.user._id.toString() === patientId) {
      return res.status(400).json({
        message: "You cannot send a connection request to yourself.",
      });
    }

    const patient = await User.findById(patientId).select(
      "fullName email role accountStatus patientProfile.rehabFocus"
    );
    if (!patient || patient.role !== "patient") {
      return res.status(404).json({
        message: "Target patient account not found.",
      });
    }

    if (patient.accountStatus !== "active") {
      return res.status(400).json({
        message: "Connection requests can only be sent to active patient accounts.",
      });
    }

    const existing = await PatientConnection.findOne({
      physiotherapistId: req.user._id,
      patientId: patient._id,
      status: { $in: ["pending", "accepted"] },
    });

    if (existing) {
      const reason =
        existing.status === "accepted"
          ? "This patient is already connected to your caseload."
          : "A pending connection request has already been sent to this patient.";
      return res.status(409).json({
        message: reason,
        code: existing.status === "accepted" ? "ALREADY_CONNECTED" : "DUPLICATE_PENDING",
      });
    }

    let connection;
    try {
      connection = await PatientConnection.create({
        physiotherapistId: req.user._id,
        patientId: patient._id,
        status: "pending",
        requestedAt: new Date(),
      });
    } catch (createErr) {
      if (createErr?.code === 11000) {
        return res.status(409).json({
          message:
            "A pending or accepted connection with this patient already exists.",
          code: "DUPLICATE_CONNECTION",
        });
      }
      throw createErr;
    }

    return res.status(201).json({
      message: "Connection request sent.",
      connection: formatPendingPatientSummary(patient, connection),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPhysioConnections(req, res, next) {
  try {
    const connections = await PatientConnection.find({
      physiotherapistId: req.user._id,
      status: { $in: ["accepted", "pending"] },
    })
      .sort({ updatedAt: -1 })
      .populate("patientId", "fullName email accountStatus patientProfile");

    const accepted = [];
    const pending = [];

    for (const conn of connections) {
      if (!conn.patientId || conn.patientId.accountStatus !== "active") continue;
      if (conn.status === "accepted") {
        accepted.push(formatAcceptedPatientSummary(conn.patientId, conn));
      } else if (conn.status === "pending") {
        pending.push(formatPendingPatientSummary(conn.patientId, conn));
      }
    }

    return res.status(200).json({ accepted, pending });
  } catch (err) {
    return next(err);
  }
}

export async function getConnectedPatientDetails(req, res, next) {
  try {
    const { patientId } = req.params;
    if (!isValidObjectId(patientId)) {
      return res.status(400).json({
        message: "Invalid patient ID.",
      });
    }

    const connection = await PatientConnection.findOne({
      physiotherapistId: req.user._id,
      patientId,
      status: "accepted",
    });

    if (!connection) {
      return res.status(403).json({
        message: "You do not have an accepted connection with this patient.",
        code: "CONNECTION_REQUIRED",
      });
    }

    const patient = await User.findOne({
      _id: patientId,
      role: "patient",
      accountStatus: "active",
    }).select("fullName email patientProfile createdAt");

    if (!patient) {
      return res.status(404).json({
        message: "Connected patient account is no longer available.",
      });
    }

    return res.status(200).json({
      patient: {
        id: patient._id.toString(),
        fullName: patient.fullName,
        email: patient.email,
        ageGroup: patient.patientProfile?.ageGroup || "",
        rehabFocus: patient.patientProfile?.rehabFocus || "",
        memberSince: patient.createdAt,
        connectionId: connection._id.toString(),
        connectedAt: connection.respondedAt || connection.updatedAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPatientConnectionRequests(req, res, next) {
  try {
    const pending = await PatientConnection.find({
      patientId: req.user._id,
      status: "pending",
    })
      .sort({ requestedAt: -1 })
      .populate("physiotherapistId", "fullName accountStatus physioProfile");

    const requests = pending
      .filter(
        (conn) =>
          conn.physiotherapistId &&
          conn.physiotherapistId.accountStatus === "active"
      )
      .map((conn) => ({
        connectionId: conn._id.toString(),
        status: conn.status,
        requestedAt: conn.requestedAt,
        physiotherapist: formatPhysioSummary(conn.physiotherapistId),
      }));

    return res.status(200).json({ requests });
  } catch (err) {
    return next(err);
  }
}

export async function getPatientConnections(req, res, next) {
  try {
    const accepted = await PatientConnection.find({
      patientId: req.user._id,
      status: "accepted",
    })
      .sort({ respondedAt: -1 })
      .populate("physiotherapistId", "fullName accountStatus physioProfile");

    const connections = accepted
      .filter(
        (conn) =>
          conn.physiotherapistId &&
          conn.physiotherapistId.accountStatus === "active"
      )
      .map((conn) => ({
        connectionId: conn._id.toString(),
        status: conn.status,
        connectedAt: conn.respondedAt || conn.updatedAt,
        physiotherapist: formatPhysioSummary(conn.physiotherapistId),
      }));

    return res.status(200).json({ connections });
  } catch (err) {
    return next(err);
  }
}

async function respondToConnectionRequest(req, res, next, targetStatus) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid connection request ID." });
    }

    const existing = await PatientConnection.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Connection request not found." });
    }

    if (existing.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to respond to this connection request.",
        code: "FORBIDDEN_CONNECTION",
      });
    }

    if (existing.status !== "pending") {
      return res.status(409).json({
        message: `This connection request has already been ${existing.status}.`,
      });
    }

    const updated = await PatientConnection.findOneAndUpdate(
      {
        _id: id,
        patientId: req.user._id,
        status: "pending",
      },
      {
        status: targetStatus,
        respondedAt: new Date(),
      },
      { new: true }
    );

    if (!updated) {
      return res.status(409).json({
        message: "This connection request is no longer pending.",
      });
    }

    return res.status(200).json({
      message:
        targetStatus === "accepted"
          ? "Connection request accepted."
          : "Connection request rejected.",
      connection: updated.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export function acceptConnectionRequest(req, res, next) {
  return respondToConnectionRequest(req, res, next, "accepted");
}

export function rejectConnectionRequest(req, res, next) {
  return respondToConnectionRequest(req, res, next, "rejected");
}

export async function removeConnection(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid connection ID." });
    }

    const existing = await PatientConnection.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Connection not found." });
    }

    const actorId = req.user._id.toString();
    const isPatient = existing.patientId.toString() === actorId;
    const isPhysio = existing.physiotherapistId.toString() === actorId;

    if (!isPatient && !isPhysio) {
      return res.status(403).json({
        message: "You are not authorized to modify this connection.",
        code: "FORBIDDEN_CONNECTION",
      });
    }

    if (!["pending", "accepted"].includes(existing.status)) {
      return res.status(409).json({
        message: "This connection has already been closed.",
      });
    }

    const nextStatus =
      existing.status === "accepted"
        ? "removed"
        : isPhysio
        ? "cancelled"
        : "rejected";

    const updateFields = {
      status: nextStatus,
      removedBy: req.user._id,
      ...(nextStatus === "removed"
        ? { removedAt: new Date() }
        : { respondedAt: new Date() }),
    };

    const updated = await PatientConnection.findOneAndUpdate(
      { _id: id, status: existing.status },
      updateFields,
      { new: true }
    );

    if (!updated) {
      return res.status(409).json({
        message: "Connection state changed concurrently. Please refresh.",
      });
    }

    return res.status(200).json({
      message:
        nextStatus === "removed"
          ? "Connection removed. Access has been revoked."
          : "Pending request closed.",
      connection: updated.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}
