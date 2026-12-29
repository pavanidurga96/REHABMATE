export function notFoundHandler(req, res) {
  return res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.code === 11000) {
    const isEmailConflict = Boolean(err?.keyPattern?.email);
    return res.status(409).json({
      message: isEmailConflict
        ? "An account with this email already exists."
        : "A duplicate record already exists.",
    });
  }

  if (err?.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation failed.",
      errors: Object.fromEntries(
        Object.entries(err.errors || {}).map(([key, val]) => [key, val.message])
      ),
    });
  }

  const statusCode = err?.statusCode || 500;
  const message =
    statusCode >= 500 ? "An unexpected server error occurred." : err.message;

  if (statusCode >= 500) {
    console.error("[ServerError]", err);
  }

  return res.status(statusCode).json({ message });
}
