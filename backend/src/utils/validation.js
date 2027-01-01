import mongoose from "mongoose";
import { ASSESSMENT_TYPES } from "../models/Assessment.js";
import { ASSIGNMENT_STATUSES } from "../models/ExerciseAssignment.js";
import {
  BODY_REGIONS,
  EXERCISE_CATEGORIES,
  EXERCISE_DIFFICULTIES,
} from "../models/Exercise.js";
import { PLAN_STATUSES } from "../models/RehabilitationPlan.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ROLES = new Set(["patient", "physiotherapist"]);

export function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(email) {
  return Boolean(email && EMAIL_REGEX.test(email));
}

export function isValidObjectId(id) {
  return typeof id === "string" && mongoose.Types.ObjectId.isValid(id);
}

export function maskEmail(email) {
  if (!email || !email.includes("@")) return "";
  const [local, domain] = email.split("@");
  if (local.length <= 2) {
    return `${local[0] || "*"}***@${domain}`;
  }
  return `${local.slice(0, 2)}***${local.slice(-1)}@${domain}`;
}

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function validateExerciseQuery(query = {}) {
  const errors = {};
  const filters = { isActive: true };

  if (typeof query.search === "string" && query.search.trim()) {
    const search = query.search.trim().slice(0, 80);
    filters.name = { $regex: escapeRegex(search), $options: "i" };
  }

  if (typeof query.bodyRegion === "string" && query.bodyRegion.trim()) {
    const region = query.bodyRegion.trim();
    if (!BODY_REGIONS.includes(region)) {
      errors.bodyRegion = "Invalid body region filter.";
    } else {
      filters.bodyRegion = region;
    }
  }

  if (typeof query.category === "string" && query.category.trim()) {
    const category = query.category.trim();
    if (!EXERCISE_CATEGORIES.includes(category)) {
      errors.category = "Invalid category filter.";
    } else {
      filters.category = category;
    }
  }

  if (typeof query.difficulty === "string" && query.difficulty.trim()) {
    const difficulty = query.difficulty.trim();
    if (!EXERCISE_DIFFICULTIES.includes(difficulty)) {
      errors.difficulty = "Invalid difficulty filter.";
    } else {
      filters.difficulty = difficulty;
    }
  }

  let page = 1;
  if (query.page !== undefined && query.page !== "") {
    const parsedPage = Number(query.page);
    if (!Number.isInteger(parsedPage) || parsedPage < 1) {
      errors.page = "Page must be a positive integer.";
    } else {
      page = parsedPage;
    }
  }

  let limit = 9;
  if (query.limit !== undefined && query.limit !== "") {
    const parsedLimit = Number(query.limit);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
      errors.limit = "Limit must be an integer between 1 and 50.";
    } else {
      limit = parsedLimit;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    filters,
    page,
    limit,
  };
}

export function validateRegisterInput(body = {}) {
  const errors = {};

  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  const role = typeof body.role === "string" ? body.role.trim() : "";

  if (fullName.length < 2 || fullName.length > 80) {
    errors.fullName = "Full name must be between 2 and 80 characters.";
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (password.length < 8 || password.length > 128) {
    errors.password = "Password must be between 8 and 128 characters.";
  }

  if (!ALLOWED_ROLES.has(role)) {
    errors.role = "Role must be either patient or physiotherapist.";
  }

  const sanitized = {
    fullName,
    email,
    password,
    role,
  };

  if (role === "patient") {
    sanitized.patientProfile = {
      ageGroup:
        typeof body.ageGroup === "string" ? body.ageGroup.trim().slice(0, 40) : "",
      rehabFocus:
        typeof body.rehabFocus === "string" ? body.rehabFocus.trim().slice(0, 120) : "",
    };
  }

  if (role === "physiotherapist") {
    sanitized.physioProfile = {
      specialization:
        typeof body.specialization === "string"
          ? body.specialization.trim().slice(0, 100)
          : "",
      clinicName:
        typeof body.clinicName === "string" ? body.clinicName.trim().slice(0, 120) : "",
      licenseReference:
        typeof body.licenseReference === "string"
          ? body.licenseReference.trim().slice(0, 80)
          : "",
    };
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: sanitized,
  };
}

export function validateLoginInput(body = {}) {
  const errors = {};
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { email, password },
  };
}

function parseValidDate(value) {
  if (value === undefined || value === null || value === "") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "INVALID" : date;
}

export function validateCreateAssessmentInput(body = {}) {
  const errors = {};
  const patientId = typeof body.patientId === "string" ? body.patientId.trim() : "";
  const assessmentType =
    typeof body.assessmentType === "string" ? body.assessmentType.trim() : "";
  const assessmentDate = parseValidDate(body.assessmentDate);
  const patientReportedConcerns =
    typeof body.patientReportedConcerns === "string"
      ? body.patientReportedConcerns.trim()
      : "";
  const functionalObservations =
    typeof body.functionalObservations === "string"
      ? body.functionalObservations.trim()
      : "";
  const mobilityObservations =
    typeof body.mobilityObservations === "string"
      ? body.mobilityObservations.trim()
      : "";
  const assessmentNotes =
    typeof body.assessmentNotes === "string" ? body.assessmentNotes.trim() : "";

  if (!isValidObjectId(patientId)) {
    errors.patientId = "A valid patientId is required.";
  }
  if (!ASSESSMENT_TYPES.includes(assessmentType)) {
    errors.assessmentType = "assessmentType must be initial or follow-up.";
  }
  if (assessmentDate === "INVALID") {
    errors.assessmentDate = "assessmentDate must be a valid date.";
  }
  if (!patientReportedConcerns) {
    errors.patientReportedConcerns = "patientReportedConcerns is required.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      patientId,
      assessmentType,
      assessmentDate: assessmentDate || new Date(),
      patientReportedConcerns: patientReportedConcerns.slice(0, 2000),
      functionalObservations: functionalObservations.slice(0, 2000),
      mobilityObservations: mobilityObservations.slice(0, 2000),
      assessmentNotes: assessmentNotes.slice(0, 2000),
    },
  };
}

export function validateUpdateAssessmentInput(body = {}) {
  const errors = {};
  const updates = {};

  if (body.assessmentType !== undefined) {
    const val =
      typeof body.assessmentType === "string" ? body.assessmentType.trim() : "";
    if (!ASSESSMENT_TYPES.includes(val)) {
      errors.assessmentType = "assessmentType must be initial or follow-up.";
    } else {
      updates.assessmentType = val;
    }
  }

  if (body.assessmentDate !== undefined) {
    const date = parseValidDate(body.assessmentDate);
    if (!date || date === "INVALID") {
      errors.assessmentDate = "assessmentDate must be a valid date.";
    } else {
      updates.assessmentDate = date;
    }
  }

  if (body.patientReportedConcerns !== undefined) {
    const val =
      typeof body.patientReportedConcerns === "string"
        ? body.patientReportedConcerns.trim()
        : "";
    if (!val) {
      errors.patientReportedConcerns =
        "patientReportedConcerns cannot be empty.";
    } else {
      updates.patientReportedConcerns = val.slice(0, 2000);
    }
  }

  for (const field of [
    "functionalObservations",
    "mobilityObservations",
    "assessmentNotes",
  ]) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== "string") {
        errors[field] = `${field} must be a string.`;
      } else {
        updates[field] = body[field].trim().slice(0, 2000);
      }
    }
  }

  if (Object.keys(updates).length === 0 && Object.keys(errors).length === 0) {
    errors.body = "At least one updatable assessment field is required.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: updates,
  };
}

export function validateCreatePlanInput(body = {}) {
  const errors = {};
  const patientId = typeof body.patientId === "string" ? body.patientId.trim() : "";
  const assessmentId =
    typeof body.assessmentId === "string" ? body.assessmentId.trim() : "";
  const planName = typeof body.planName === "string" ? body.planName.trim() : "";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  const startDate = parseValidDate(body.startDate);
  const endDate = parseValidDate(body.endDate);
  const status =
    typeof body.status === "string" && body.status.trim()
      ? body.status.trim()
      : "draft";

  let goals = [];
  if (Array.isArray(body.goals)) {
    goals = body.goals
      .filter((g) => typeof g === "string")
      .map((g) => g.trim().slice(0, 300))
      .filter(Boolean);
  }

  if (!isValidObjectId(patientId)) {
    errors.patientId = "A valid patientId is required.";
  }
  if (!isValidObjectId(assessmentId)) {
    errors.assessmentId = "A valid assessmentId is required.";
  }
  if (planName.length < 2 || planName.length > 120) {
    errors.planName = "planName must be between 2 and 120 characters.";
  }
  if (goals.length === 0) {
    errors.goals = "At least one non-empty goal is required.";
  }
  if (!startDate || startDate === "INVALID") {
    errors.startDate = "A valid startDate is required.";
  }
  if (endDate === "INVALID") {
    errors.endDate = "endDate must be a valid date.";
  }
  if (
    startDate &&
    startDate !== "INVALID" &&
    endDate &&
    endDate !== "INVALID" &&
    endDate < startDate
  ) {
    errors.endDate = "endDate cannot be earlier than startDate.";
  }
  if (!["draft", "active"].includes(status)) {
    errors.status = "Initial plan status must be draft or active.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      patientId,
      assessmentId,
      planName,
      goals,
      startDate,
      endDate,
      status,
      notes: notes.slice(0, 2000),
    },
  };
}

export function validateUpdatePlanInput(body = {}) {
  const errors = {};
  const updates = {};

  if (body.assessmentId !== undefined) {
    const val =
      typeof body.assessmentId === "string" ? body.assessmentId.trim() : "";
    if (!isValidObjectId(val)) {
      errors.assessmentId = "A valid assessmentId is required.";
    } else {
      updates.assessmentId = val;
    }
  }

  if (body.planName !== undefined) {
    const val = typeof body.planName === "string" ? body.planName.trim() : "";
    if (val.length < 2 || val.length > 120) {
      errors.planName = "planName must be between 2 and 120 characters.";
    } else {
      updates.planName = val;
    }
  }

  if (body.goals !== undefined) {
    if (!Array.isArray(body.goals)) {
      errors.goals = "goals must be an array of strings.";
    } else {
      const cleaned = body.goals
        .filter((g) => typeof g === "string")
        .map((g) => g.trim().slice(0, 300))
        .filter(Boolean);
      if (cleaned.length === 0) {
        errors.goals = "At least one non-empty goal is required.";
      } else {
        updates.goals = cleaned;
      }
    }
  }

  if (body.startDate !== undefined) {
    const date = parseValidDate(body.startDate);
    if (!date || date === "INVALID") {
      errors.startDate = "startDate must be a valid date.";
    } else {
      updates.startDate = date;
    }
  }

  if (body.endDate !== undefined) {
    if (body.endDate === null || body.endDate === "") {
      updates.endDate = null;
    } else {
      const date = parseValidDate(body.endDate);
      if (date === "INVALID") {
        errors.endDate = "endDate must be a valid date.";
      } else {
        updates.endDate = date;
      }
    }
  }

  if (body.notes !== undefined) {
    if (typeof body.notes !== "string") {
      errors.notes = "notes must be a string.";
    } else {
      updates.notes = body.notes.trim().slice(0, 2000);
    }
  }

  if (Object.keys(updates).length === 0 && Object.keys(errors).length === 0) {
    errors.body = "At least one updatable plan field is required.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: updates,
  };
}

export function validatePlanStatusInput(body = {}) {
  const status = typeof body.status === "string" ? body.status.trim() : "";
  if (!PLAN_STATUSES.includes(status)) {
    return {
      isValid: false,
      errors: {
        status: "status must be one of draft, active, paused, or completed.",
      },
      data: null,
    };
  }
  return { isValid: true, errors: {}, data: { status } };
}

function cleanStringArray(value, maxLen = 300) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item === "string")
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean);
}

export function validateCreateAssignmentInput(body = {}) {
  const errors = {};
  const planId = typeof body.planId === "string" ? body.planId.trim() : "";
  const patientId = typeof body.patientId === "string" ? body.patientId.trim() : "";
  const exerciseId =
    typeof body.exerciseId === "string" ? body.exerciseId.trim() : "";
  const sets = Number(body.sets);
  const repetitions =
    typeof body.repetitions === "string" ? body.repetitions.trim() : "";
  const duration =
    typeof body.duration === "string" ? body.duration.trim() : "";
  const schedule =
    typeof body.schedule === "string" ? body.schedule.trim() : "";
  const personalizedInstructions =
    typeof body.personalizedInstructions === "string"
      ? body.personalizedInstructions.trim()
      : "";
  const precautions =
    body.precautions !== undefined ? cleanStringArray(body.precautions) : [];

  if (!isValidObjectId(planId)) errors.planId = "A valid planId is required.";
  if (!isValidObjectId(patientId)) {
    errors.patientId = "A valid patientId is required.";
  }
  if (!isValidObjectId(exerciseId)) {
    errors.exerciseId = "A valid exerciseId is required.";
  }
  if (!Number.isInteger(sets) || sets < 1 || sets > 20) {
    errors.sets = "sets must be an integer between 1 and 20.";
  }
  if (!repetitions) {
    errors.repetitions = "repetitions is required.";
  }
  if (!schedule) {
    errors.schedule = "schedule is required.";
  }
  if (body.precautions !== undefined && !Array.isArray(body.precautions)) {
    errors.precautions = "precautions must be an array of strings.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      planId,
      patientId,
      exerciseId,
      sets,
      repetitions: repetitions.slice(0, 80),
      duration: duration.slice(0, 80),
      schedule: schedule.slice(0, 120),
      personalizedInstructions: personalizedInstructions.slice(0, 2000),
      precautions,
    },
  };
}

export function validateUpdateAssignmentInput(body = {}) {
  const errors = {};
  const updates = {};

  if (body.sets !== undefined) {
    const sets = Number(body.sets);
    if (!Number.isInteger(sets) || sets < 1 || sets > 20) {
      errors.sets = "sets must be an integer between 1 and 20.";
    } else {
      updates.sets = sets;
    }
  }

  if (body.repetitions !== undefined) {
    const val =
      typeof body.repetitions === "string" ? body.repetitions.trim() : "";
    if (!val) {
      errors.repetitions = "repetitions cannot be empty.";
    } else {
      updates.repetitions = val.slice(0, 80);
    }
  }

  if (body.duration !== undefined) {
    if (typeof body.duration !== "string") {
      errors.duration = "duration must be a string.";
    } else {
      updates.duration = body.duration.trim().slice(0, 80);
    }
  }

  if (body.schedule !== undefined) {
    const val = typeof body.schedule === "string" ? body.schedule.trim() : "";
    if (!val) {
      errors.schedule = "schedule cannot be empty.";
    } else {
      updates.schedule = val.slice(0, 120);
    }
  }

  if (body.personalizedInstructions !== undefined) {
    if (typeof body.personalizedInstructions !== "string") {
      errors.personalizedInstructions =
        "personalizedInstructions must be a string.";
    } else {
      updates.personalizedInstructions = body.personalizedInstructions
        .trim()
        .slice(0, 2000);
    }
  }

  if (body.precautions !== undefined) {
    if (!Array.isArray(body.precautions)) {
      errors.precautions = "precautions must be an array of strings.";
    } else {
      updates.precautions = cleanStringArray(body.precautions);
    }
  }

  if (Object.keys(updates).length === 0 && Object.keys(errors).length === 0) {
    errors.body = "At least one updatable prescription field is required.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: updates,
  };
}

export function validateAssignmentStatusInput(body = {}) {
  const status = typeof body.status === "string" ? body.status.trim() : "";
  if (!ASSIGNMENT_STATUSES.includes(status)) {
    return {
      isValid: false,
      errors: {
        status: "status must be one of active, paused, or completed.",
      },
      data: null,
    };
  }
  return { isValid: true, errors: {}, data: { status } };
}
