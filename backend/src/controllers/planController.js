import { Assessment } from "../models/Assessment.js";
import {
  ALLOWED_PLAN_TRANSITIONS,
  RehabilitationPlan,
} from "../models/RehabilitationPlan.js";
import { User } from "../models/User.js";
import { hasAcceptedConnection } from "../utils/accessControl.js";
import {
  isValidObjectId,
  validateCreatePlanInput,
  validatePlanStatusInput,
  validateUpdatePlanInput,
} from "../utils/validation.js";

function buildPlanSnapshot(plan, actorId) {
  return {
    version: plan.version,
    savedAt: new Date(),
    savedBy: actorId,
    assessmentId: plan.assessmentId,
    planName: plan.planName,
    goals: [...plan.goals],
    startDate: plan.startDate,
    endDate: plan.endDate,
    status: plan.status,
    notes: plan.notes,
  };
}

export async function createPlan(req, res, next) {
  try {
    const { isValid, errors, data } = validateCreatePlanInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Please fix the highlighted rehabilitation plan fields.",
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
          "Rehabilitation plans can only be created for active patient accounts.",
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

    const assessment = await Assessment.findById(data.assessmentId);
    if (!assessment) {
      return res.status(404).json({ message: "Referenced assessment not found." });
    }
    if (
      assessment.patientId.toString() !== data.patientId ||
      assessment.physiotherapistId.toString() !== req.user._id.toString()
    ) {
      return res.status(400).json({
        message:
          "The referenced assessment does not belong to this patient and physiotherapist.",
        code: "INVALID_ASSESSMENT_REFERENCE",
      });
    }

    const plan = await RehabilitationPlan.create({
      patientId: data.patientId,
      physiotherapistId: req.user._id,
      assessmentId: data.assessmentId,
      planName: data.planName,
      goals: data.goals,
      startDate: data.startDate,
      endDate: data.endDate,
      status: data.status,
      notes: data.notes,
      version: 1,
    });

    return res.status(201).json({
      message: "Rehabilitation plan created successfully.",
      plan: plan.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

function sanitizePlanForPatient(planJson) {
  return {
    id: planJson.id,
    patientId: planJson.patientId,
    planName: planJson.planName,
    goals: planJson.goals,
    startDate: planJson.startDate,
    endDate: planJson.endDate,
    status: planJson.status,
    version: planJson.version,
    createdAt: planJson.createdAt,
    updatedAt: planJson.updatedAt,
  };
}

export async function listPatientPlans(req, res, next) {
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
          message: "You cannot view another patient's rehabilitation plans.",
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

    const plans = await RehabilitationPlan.find(query).sort({ createdAt: -1 });
    const formatted = plans.map((doc) => {
      const json = doc.toJSON();
      return req.user.role === "patient" ? sanitizePlanForPatient(json) : json;
    });

    return res.status(200).json({
      plans: formatted,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPlanById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid plan ID." });
    }

    const plan = await RehabilitationPlan.findById(id);
    if (!plan) {
      return res.status(404).json({ message: "Rehabilitation plan not found." });
    }

    const actorId = req.user._id.toString();

    if (req.user.role === "patient") {
      if (plan.patientId.toString() !== actorId) {
        return res.status(403).json({
          message: "You are not authorized to view this rehabilitation plan.",
          code: "FORBIDDEN_RECORD",
        });
      }
    } else if (req.user.role === "physiotherapist") {
      if (plan.physiotherapistId.toString() !== actorId) {
        return res.status(403).json({
          message: "You are not authorized to view this rehabilitation plan.",
          code: "FORBIDDEN_RECORD",
        });
      }
      const connected = await hasAcceptedConnection(
        req.user._id,
        plan.patientId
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

    const json = plan.toJSON();
    return res.status(200).json({
      plan: req.user.role === "patient" ? sanitizePlanForPatient(json) : json,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updatePlan(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid plan ID." });
    }

    const { isValid, errors, data } = validateUpdatePlanInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Please fix the highlighted plan update fields.",
        errors,
      });
    }

    const plan = await RehabilitationPlan.findById(id);
    if (!plan) {
      return res.status(404).json({ message: "Rehabilitation plan not found." });
    }

    if (plan.physiotherapistId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to update this rehabilitation plan.",
        code: "FORBIDDEN_RECORD",
      });
    }

    const connected = await hasAcceptedConnection(req.user._id, plan.patientId);
    if (!connected) {
      return res.status(403).json({
        message: "You must have an accepted connection with this patient.",
        code: "CONNECTION_REQUIRED",
      });
    }

    if (data.assessmentId) {
      const assessment = await Assessment.findById(data.assessmentId);
      if (!assessment) {
        return res
          .status(404)
          .json({ message: "Referenced assessment not found." });
      }
      if (
        assessment.patientId.toString() !== plan.patientId.toString() ||
        assessment.physiotherapistId.toString() !== req.user._id.toString()
      ) {
        return res.status(400).json({
          message:
            "The referenced assessment does not belong to this patient and physiotherapist.",
          code: "INVALID_ASSESSMENT_REFERENCE",
        });
      }
    }

    const nextStartDate = data.startDate ?? plan.startDate;
    const nextEndDate =
      data.endDate !== undefined ? data.endDate : plan.endDate;
    if (nextEndDate && nextEndDate < nextStartDate) {
      return res.status(400).json({
        message: "endDate cannot be earlier than startDate.",
        errors: { endDate: "endDate cannot be earlier than startDate." },
      });
    }

    plan.versionHistory.push(buildPlanSnapshot(plan, req.user._id));
    plan.version += 1;
    Object.assign(plan, data);
    await plan.save();

    return res.status(200).json({
      message: "Rehabilitation plan updated successfully.",
      plan: plan.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updatePlanStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid plan ID." });
    }

    const { isValid, errors, data } = validatePlanStatusInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Invalid plan status.",
        errors,
      });
    }

    const plan = await RehabilitationPlan.findById(id);
    if (!plan) {
      return res.status(404).json({ message: "Rehabilitation plan not found." });
    }

    if (plan.physiotherapistId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to update this plan status.",
        code: "FORBIDDEN_RECORD",
      });
    }

    const connected = await hasAcceptedConnection(req.user._id, plan.patientId);
    if (!connected) {
      return res.status(403).json({
        message: "You must have an accepted connection with this patient.",
        code: "CONNECTION_REQUIRED",
      });
    }

    if (plan.status === data.status) {
      return res.status(409).json({
        message: `Plan is already in '${data.status}' status.`,
      });
    }

    const allowedNext = ALLOWED_PLAN_TRANSITIONS[plan.status] || [];
    if (!allowedNext.includes(data.status)) {
      return res.status(409).json({
        message: `Cannot transition plan from '${plan.status}' to '${data.status}'.`,
        code: "INVALID_STATUS_TRANSITION",
      });
    }

    plan.versionHistory.push(buildPlanSnapshot(plan, req.user._id));
    plan.version += 1;
    plan.status = data.status;
    await plan.save();

    return res.status(200).json({
      message: "Rehabilitation plan status updated.",
      plan: plan.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}
