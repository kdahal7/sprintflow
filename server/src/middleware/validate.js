import mongoose from "mongoose";

/**
 * Custom HTTP error with an explicit status code and optional validation details.
 */
export class AppError extends Error {
  constructor(message, statusCode = 400, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * Wraps async Express route handlers and forwards rejections to errorHandler.
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Validates that a route parameter is a well-formed MongoDB ObjectId.
 */
export function validateObjectId(paramName = "id") {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(new AppError(`Invalid ${paramName}: "${value}"`, 400));
    }
    return next();
  };
}
