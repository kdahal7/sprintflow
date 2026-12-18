import mongoose from "mongoose";

/**
 * Fallback 404 handler for unknown API routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Centralized Express error handler translating Mongoose, Mongo duplicate key,
 * and AppError instances into predictable JSON responses.
 */
export function errorHandler(err, _req, res, _next) {
  if (err?.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    return res.status(409).json({
      message: `Duplicate value for ${fields.join(", ") || "unique field"}`,
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      message: details[0]?.message || "Validation failed",
      errors: details,
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      message: `Invalid value for ${err.path}`,
    });
  }

  const status = err.statusCode || 500;
  res.status(status).json({
    message: status === 500 ? "Internal server error" : err.message,
    ...(err.details ? { errors: err.details } : {}),
  });
}
