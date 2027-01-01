import { Exercise } from "../models/Exercise.js";
import {
  ALLOWED_ASSIGNMENT_TRANSITIONS,
  ASSIGNMENT_STATUSES,
  ExerciseAssignment,
} from "../models/ExerciseAssignment.js";
import { RehabilitationPlan } from "../models/RehabilitationPlan.js";
import { User } from "../models/User.js";
import { hasAcceptedConnection } from "../utils/accessControl.js";
import {
  isValidObjectId,
  validateAssignmentStatusInput,
  validateCreateAssignmentInput,
  validateUpdateAssignmentInput,
} from "../utils/validation.js";

function buildPrescriptionSnapshot(assignment, actorId) {
  return {
    version: assignment.version,
    savedAt: new Date(),
    savedBy: actorId,
    sets: assignment.sets,
    repetitions: assignment.repetitions,
    duration: assignment.duration,
    schedule: assignment.schedule,
    personalizedInstructions: assignment.personalizedInstructions,
    precautions: [...(assignment.precautions || [])],
    status: assignment.status,
  };
}

export async function createAssignment(req, res, next) {
  try {
    const { isValid, errors, data } = validateCreateAssignmentInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Please fix the highlighted assignment fields.",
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
        message:
          "Exercises can only be assigned to active patient accounts.",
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

    const plan = await RehabilitationPlan.findById(data.planId);
    if (!plan) {
      return res.status(404).json({ message: "Rehabilitation plan not found." });
    }
    if (plan.physiotherapistId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to assign exercises to this plan.",
        code: "FORBIDDEN_RECORD",
      });
    }
    if (plan.patientId.toString() !== data.patientId) {
      return res.status(400).json({
        message: "The rehabilitation plan does not belong to this patient.",
        code: "PLAN_PATIENT_MISMATCH",
      });
    }
    if (!["draft", "active"].includes(plan.status)) {
      return res.status(409).json({
        message: `Cannot assign exercises to a '${plan.status}' rehabilitation plan.`,
        code: "PLAN_NOT_ASSIGNABLE",
      });
    }

    const exercise = await Exercise.findOne({
      _id: data.exerciseId,
      isActive: true,
    });
    if (!exercise) {
      return res.status(404).json({
        message: "Active exercise not found in the Exercise Library.",
      });
    }

    const assignment = await ExerciseAssignment.create({
      planId: plan._id,
      patientId: patient._id,
      physiotherapistId: req.user._id,
      exerciseId: exercise._id,
      exerciseSnapshot: {
        name: exercise.name,
        slug: exercise.slug,
        bodyRegion: exercise.bodyRegion,
        category: exercise.category,
        difficulty: exercise.difficulty,
        equipment: exercise.equipment,
        monitoringSupported: Boolean(exercise.monitoringSupported),
      },
      sets: data.sets,
      repetitions: data.repetitions,
      duration: data.duration,
      schedule: data.schedule,
      personalizedInstructions: data.personalizedInstructions,
      precautions: data.precautions,
      status: "active",
      assignedAt: new Date(),
      version: 1,
    });

    return res.status(201).json({
      message: "Exercise assigned successfully.",
      assignment: assignment.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAssignmentById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid assignment ID." });
    }

    const assignment = await ExerciseAssignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    const actorId = req.user._id.toString();

    if (req.user.role === "patient") {
      if (assignment.patientId.toString() !== actorId) {
        return res.status(403).json({
          message: "You are not authorized to view this assignment.",
          code: "FORBIDDEN_RECORD",
        });
      }
    } else if (req.user.role === "physiotherapist") {
      if (assignment.physiotherapistId.toString() !== actorId) {
        return res.status(403).json({
          message: "You are not authorized to view this assignment.",
          code: "FORBIDDEN_RECORD",
        });
      }
      const connected = await hasAcceptedConnection(
        req.user._id,
        assignment.patientId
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

    return res.status(200).json({ assignment: assignment.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function updateAssignment(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid assignment ID." });
    }

    const { isValid, errors, data } = validateUpdateAssignmentInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Please fix the highlighted prescription update fields.",
        errors,
      });
    }

    const assignment = await ExerciseAssignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    if (assignment.physiotherapistId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to update this assignment.",
        code: "FORBIDDEN_RECORD",
      });
    }

    const connected = await hasAcceptedConnection(
      req.user._id,
      assignment.patientId
    );
    if (!connected) {
      return res.status(403).json({
        message: "You must have an accepted connection with this patient.",
        code: "CONNECTION_REQUIRED",
      });
    }

    if (assignment.status === "completed") {
      return res.status(409).json({
        message: "Completed assignments cannot be modified.",
        code: "ASSIGNMENT_COMPLETED",
      });
    }

    assignment.prescriptionHistory.push(
      buildPrescriptionSnapshot(assignment, req.user._id)
    );
    assignment.version += 1;
    Object.assign(assignment, data);
    await assignment.save();

    return res.status(200).json({
      message: "Prescription updated successfully.",
      assignment: assignment.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateAssignmentStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid assignment ID." });
    }

    const { isValid, errors, data } = validateAssignmentStatusInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Invalid assignment status.",
        errors,
      });
    }

    const assignment = await ExerciseAssignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    if (assignment.physiotherapistId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to update this assignment status.",
        code: "FORBIDDEN_RECORD",
      });
    }

    const connected = await hasAcceptedConnection(
      req.user._id,
      assignment.patientId
    );
    if (!connected) {
      return res.status(403).json({
        message: "You must have an accepted connection with this patient.",
        code: "CONNECTION_REQUIRED",
      });
    }

    if (assignment.status === data.status) {
      return res.status(409).json({
        message: `Assignment is already in '${data.status}' status.`,
      });
    }

    const allowedNext = ALLOWED_ASSIGNMENT_TRANSITIONS[assignment.status] || [];
    if (!allowedNext.includes(data.status)) {
      return res.status(409).json({
        message: `Cannot transition assignment from '${assignment.status}' to '${data.status}'.`,
        code: "INVALID_STATUS_TRANSITION",
      });
    }

    assignment.prescriptionHistory.push(
      buildPrescriptionSnapshot(assignment, req.user._id)
    );
    assignment.version += 1;
    assignment.status = data.status;
    await assignment.save();

    return res.status(200).json({
      message: "Assignment status updated.",
      assignment: assignment.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function listPatientAssignments(req, res, next) {
  try {
    const query = { patientId: req.user._id };

    if (req.query.status !== undefined && req.query.status !== "") {
      const status = String(req.query.status).trim();
      if (!ASSIGNMENT_STATUSES.includes(status)) {
        return res.status(400).json({
          message: "status filter must be one of active, paused, or completed.",
        });
      }
      query.status = status;
    }

    const assignments = await ExerciseAssignment.find(query)
      .sort({ assignedAt: -1 })
      .populate("planId", "planName status startDate endDate");

    return res.status(200).json({
      assignments: assignments.map((doc) => doc.toJSON()),
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAssignmentsForPatient(req, res, next) {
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
          message: "You cannot view another patient's assignments.",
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

    const assignments = await ExerciseAssignment.find(query)
      .sort({ assignedAt: -1 })
      .populate("planId", "planName status");

    return res.status(200).json({
      assignments: assignments.map((doc) => doc.toJSON()),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPatientAssignmentById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid assignment ID." });
    }

    const assignment = await ExerciseAssignment.findById(id).populate(
      "planId",
      "planName status startDate endDate"
    );
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    if (assignment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to view this assignment.",
        code: "FORBIDDEN_RECORD",
      });
    }

    return res.status(200).json({ assignment: assignment.toJSON() });
  } catch (err) {
    return next(err);
  }
}
