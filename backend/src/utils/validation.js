import mongoose from "mongoose";
import {
  BODY_REGIONS,
  EXERCISE_CATEGORIES,
  EXERCISE_DIFFICULTIES,
} from "../models/Exercise.js";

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
