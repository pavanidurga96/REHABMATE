const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ROLES = new Set(["patient", "physiotherapist"]);

export function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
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
