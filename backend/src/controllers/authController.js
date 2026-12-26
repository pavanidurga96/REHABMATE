import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  getClearCookieOptions,
  signAuthToken,
} from "../utils/jwt.js";
import {
  validateLoginInput,
  validateRegisterInput,
} from "../utils/validation.js";

const BCRYPT_SALT_ROUNDS = 12;

export async function register(req, res, next) {
  try {
    const { isValid, errors, data } = validateRegisterInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Please fix the highlighted registration fields.",
        errors,
      });
    }

    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
        errors: { email: "This email is already registered." },
      });
    }

    const passwordHash = await bcrypt.hash(data.password, BCRYPT_SALT_ROUNDS);
    const accountStatus = data.role === "patient" ? "active" : "pending";

    const newUser = await User.create({
      fullName: data.fullName,
      email: data.email,
      passwordHash,
      role: data.role,
      accountStatus,
      ...(data.patientProfile ? { patientProfile: data.patientProfile } : {}),
      ...(data.physioProfile ? { physioProfile: data.physioProfile } : {}),
    });

    const token = signAuthToken(newUser);
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    return res.status(201).json({
      message:
        accountStatus === "pending"
          ? "Physiotherapist account created and awaiting verification."
          : "Patient account created successfully.",
      user: newUser.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { isValid, errors, data } = validateLoginInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Please provide a valid email and password.",
        errors,
      });
    }

    const user = await User.findOne({ email: data.email }).select("+passwordHash");
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(data.password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    if (user.accountStatus === "inactive") {
      return res.status(403).json({
        message: "This account is inactive. Please contact support.",
        code: "ACCOUNT_INACTIVE",
      });
    }

    const token = signAuthToken(user);
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    return res.status(200).json({
      message:
        user.accountStatus === "pending"
          ? "Signed in. Your physiotherapist account is awaiting verification."
          : "Signed in successfully.",
      user: user.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  return res.status(200).json({ message: "Logged out successfully." });
}

export function getMe(req, res) {
  return res.status(200).json({
    user: req.user.toJSON(),
  });
}
