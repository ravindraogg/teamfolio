/**
 * Wraps an async route handler to catch errors and forward them to Express error middleware.
 * Eliminates repetitive try/catch blocks in controllers.
 */
const { z } = require('zod');

const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Global error handler middleware for Express.
 * Handles Zod validation errors and generic server errors uniformly.
 */
const globalErrorHandler = (err, req, res, next) => {
  if (err instanceof z.ZodError) {
    const errorMsg = err.errors.map((e) => e.message).join(', ');
    return res.status(400).json({ success: false, message: errorMsg });
  }

  console.error('Unhandled Error:', err);
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
};

module.exports = { catchAsync, globalErrorHandler };
