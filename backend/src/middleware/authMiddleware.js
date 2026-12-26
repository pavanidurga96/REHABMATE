import { User } from "../models/User.js";
import {
  AUTH_COOKIE_NAME,
  getClearCookieOptions,
  verifyAuthToken,
} from "../utils/jwt.js";

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      return res.status(401).json({
        message: "Authentication required.",
        code: "AUTH_REQUIRED",
      });
    }

    let decoded;
    try {
      decoded = verifyAuthToken(token);
    } catch (err) {
      if (err?.name === "TokenExpiredError") {
        return res.status(401).json({
          message: "Session expired. Please sign in again.",
          code: "TOKEN_EXPIRED",
        });
      }
      return res.status(401).json({
        message: "Invalid authentication token.",
        code: "TOKEN_INVALID",
      });
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({
        message: "Account not found.",
        code: "USER_NOT_FOUND",
      });
    }

    if (user.accountStatus === "inactive") {
      res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
      return res.status(403).json({
        message: "This account is inactive.",
        code: "ACCOUNT_INACTIVE",
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required.",
        code: "AUTH_REQUIRED",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to access this resource.",
        code: "FORBIDDEN_ROLE",
      });
    }

    return next();
  };
}

export function requireActiveAccount(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required.",
      code: "AUTH_REQUIRED",
    });
  }

  if (req.user.accountStatus === "pending") {
    return res.status(403).json({
      message:
        "Your physiotherapist account is pending verification and cannot access clinical features yet.",
      code: "ACCOUNT_PENDING",
    });
  }

  if (req.user.accountStatus !== "active") {
    return res.status(403).json({
      message: "Your account is not active.",
      code: "ACCOUNT_INACTIVE",
    });
  }

  return next();
}
