import { Assessment } from "../models/Assessment.js";
import { User } from "../models/User.js";
import { hasAcceptedConnection } from "../utils/accessControl.js";
import {
  isValidObjectId,
  validateCreateAssessmentInput,
  validateUpdateAssessmentInput,
} from "../utils/validation.js";

export async function createAssessment(req, res, next) {
  try {
    const { isValid, errors, data } = validateCreateAssessmentInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Please fix the highlighted assessment fields.",
        errors,
      });
    }

    const patient = await User.findById(data.patientId).select(
      "role accountStatus"
    );
    if (!patient || patient.role !== "patient") {
      return res.status(404).json({ message: "Patient account not found." });
    }
    if (patient.accountStatus !== "active") {
      return res.status(400).json({
        message: "Assessments can only be created for active patient accounts.",
      });
    }

    const connected = await hasAcceptedConnection(
      req.user._id,
      data.patientId
    );
    if (!connected) {
      return res.status(403).json({
        message: "You must have an accepted connection with this patient.",
        code: "CONNECTION_REQUIRED",
      });
    }

    const assessment = await Assessment.create({
      patientId: data.patientId,
      physiotherapistId: req.user._id,
      assessmentType: data.assessmentType,
      assessmentDate: data.assessmentDate,
      patientReportedConcerns: data.patientReportedConcerns,
      functionalObservations: data.functionalObservations,
      mobilityObservations: data.mobilityObservations,
      assessmentNotes: data.assessmentNotes,
    });

    return res.status(201).json({
      message: "Assessment created successfully.",
      assessment: assessment.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function listPatientAssessments(req, res, next) {
  try {
    const { patientId } = req.params;
    if (!isValidObjectId(patientId)) {
      return res.status(400).json({ message: "Invalid patient ID." });
    }

    const actorId = req.user._id.toString();
    let query = { patientId };

    if (req.user.role === "patient") {
      if (actorId !== patientId) {
        return res.status(403).json({
          message: "You cannot view another patient's assessments.",
          code: "FORBIDDEN_RECORD",
        });
      }
    } else if (req.user.role === "physiotherapist") {
      const connected = await hasAcceptedConnection(req.user._id, patientId);
      if (!connected) {
        return res.status(403).json({
          message: "You do not have an accepted connection with this patient.",
          code: "CONNECTION_REQUIRED",
        });
      }
      query = { patientId, physiotherapistId: req.user._id };
    } else {
      return res.status(403).json({ message: "Access denied." });
    }

    const assessments = await Assessment.find(query).sort({
      assessmentDate: -1,
      createdAt: -1,
    });

    return res.status(200).json({
      assessments: assessments.map((doc) => doc.toJSON()),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAssessmentById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid assessment ID." });
    }

    const assessment = await Assessment.findById(id);
    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found." });
    }

    const actorId = req.user._id.toString();

    if (req.user.role === "patient") {
      if (assessment.patientId.toString() !== actorId) {
        return res.status(403).json({
          message: "You are not authorized to view this assessment.",
          code: "FORBIDDEN_RECORD",
        });
      }
    } else if (req.user.role === "physiotherapist") {
      if (assessment.physiotherapistId.toString() !== actorId) {
        return res.status(403).json({
          message: "You are not authorized to view this assessment.",
          code: "FORBIDDEN_RECORD",
        });
      }
      const connected = await hasAcceptedConnection(
        req.user._id,
        assessment.patientId
      );
      if (!connected) {
        return res.status(403).json({
          message: "You no longer have an accepted connection with this patient.",
          code: "CONNECTION_REQUIRED",
        });
      }
    } else {
      return res.status(403).json({ message: "Access denied." });
    }

    return res.status(200).json({ assessment: assessment.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function updateAssessment(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid assessment ID." });
    }

    const { isValid, errors, data } = validateUpdateAssessmentInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Please fix the highlighted assessment update fields.",
        errors,
      });
    }

    const assessment = await Assessment.findById(id);
    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found." });
    }

    if (assessment.physiotherapistId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to update this assessment.",
        code: "FORBIDDEN_RECORD",
      });
    }

    const connected = await hasAcceptedConnection(
      req.user._id,
      assessment.patientId
    );
    if (!connected) {
      return res.status(403).json({
        message: "You must have an accepted connection with this patient.",
        code: "CONNECTION_REQUIRED",
      });
    }

    assessment.revisionHistory.push({
      updatedAt: new Date(),
      updatedBy: req.user._id,
      previousValues: {
        assessmentType: assessment.assessmentType,
        assessmentDate: assessment.assessmentDate,
        patientReportedConcerns: assessment.patientReportedConcerns,
        functionalObservations: assessment.functionalObservations,
        mobilityObservations: assessment.mobilityObservations,
        assessmentNotes: assessment.assessmentNotes,
      },
    });

    Object.assign(assessment, data);
    await assessment.save();

    return res.status(200).json({
      message: "Assessment updated successfully.",
      assessment: assessment.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}
