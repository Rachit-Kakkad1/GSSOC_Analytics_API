const AppError = require('../utils/AppError');

/**
 * Centralized error-handling middleware.
 * Sends JSON error responses with appropriate status codes.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    err = new AppError(`Validation failed: ${messages.join('. ')}`, 400);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue).join(', ');
    err = new AppError(`Duplicate value for field(s): ${field}`, 409);
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    err = new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  }

  const response = {
    success: false,
    status: err.status,
    message: err.message,
  };

  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  console.error(`❌ [${err.statusCode}] ${err.message}`);

  res.status(err.statusCode).json(response);
};

module.exports = errorHandler;
