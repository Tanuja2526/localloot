export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Default error
  let error = {
    success: false,
    message: err.message || 'Internal Server Error',
    statusCode: err.statusCode || 500
  };

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = {
      success: false,
      message: `Validation Error: ${message}`,
      statusCode: 400
    };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = {
      success: false,
      message: 'Invalid token',
      statusCode: 401
    };
  }

  if (err.name === 'TokenExpiredError') {
    error = {
      success: false,
      message: 'Token expired',
      statusCode: 401
    };
  }

  // PostgreSQL errors
  if (err.code === '23505') { // Unique violation
    error = {
      success: false,
      message: 'Resource already exists',
      statusCode: 409
    };
  }

  if (err.code === '23503') { // Foreign key violation
    error = {
      success: false,
      message: 'Referenced resource does not exist',
      statusCode: 400
    };
  }

  if (err.code === '23502') { // Not null violation
    error = {
      success: false,
      message: 'Required field is missing',
      statusCode: 400
    };
  }

  // Rate limit error
  if (err.status === 429) {
    error = {
      success: false,
      message: 'Too many requests, please try again later',
      statusCode: 429
    };
  }

  // Development vs Production error details
  if (process.env.NODE_ENV === 'development') {
    error.stack = err.stack;
    error.details = err;
  }

  res.status(error.statusCode).json(error);
};

