import { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger';
import { AppError } from '../errors';

// Custom extended request interface
// eslint-disable-next-line no-unused-vars
interface ExtendedRequest extends Request {
  requestId: string;
  startTime: number;
}

interface MongoError extends Error {
  code?: number;
}

interface ValidationErrorDetails extends Error {
  errors: Record<string, { message: string }>;
}

interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code?: string;
    statusCode: number;
    timestamp: string;
    path: string;
    method: string;
    stack?: string;
  };
}

// Handle async errors wrapper
export const asyncHandler =
  (
    fn: (
      // eslint-disable-next-line no-unused-vars
      _req: Request,

      // eslint-disable-next-line no-unused-vars
      _res: Response,

      // eslint-disable-next-line no-unused-vars
      _next: NextFunction
    ) => Promise<void>
  ) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

// Global error handler middleware
export const globalErrorHandler = (
  error: Error,
  req: Request,
  res: Response,

  // eslint-disable-next-line no-unused-vars
  _next: NextFunction
): void => {
  let err: AppError =
    error instanceof AppError ? error : new AppError(error.message);

  // Mongoose bad ObjectId
  if (error.name === 'CastError') {
    const message = 'Resource not found';
    err = new AppError(message, 404, true, 'CAST_ERROR');
  }

  // Mongoose duplicate key
  if (error.name === 'MongoError' && (error as MongoError).code === 11000) {
    const message = 'Duplicate field value entered';
    err = new AppError(message, 400, true, 'DUPLICATE_FIELD');
  }

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    const validationError = error as unknown as ValidationErrorDetails;
    const message = Object.values(validationError.errors)
      .map((val) => val.message)
      .join(', ');
    err = new AppError(message, 400, true, 'VALIDATION_ERROR');
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    const message = 'Invalid token. Please log in again!';
    err = new AppError(message, 401, true, 'INVALID_TOKEN');
  }

  if (error.name === 'TokenExpiredError') {
    const message = 'Your token has expired! Please log in again.';
    err = new AppError(message, 401, true, 'EXPIRED_TOKEN');
  }

  // Ensure we have a valid AppError
  if (!err.statusCode) {
    err = new AppError(err.message, 500, false);
  }

  const errorResponse: ErrorResponse = {
    success: false,
    error: {
      message: err.message,
      code: err.code,
      statusCode: err.statusCode,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      method: req.method,
    },
  };

  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    errorResponse.error.stack = err.stack;
  }

  // Log error
  const logLevel = err.statusCode >= 500 ? 'error' : 'warn';
  logger[logLevel](err.message, {
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
      statusCode: err.statusCode,
      code: err.code,
      isOperational: err.isOperational,
    },
    request: {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    user: (req as any).user?.id || 'anonymous',
  });

  res.status(err.statusCode).json(errorResponse);
};

// 404 error handler
export const notFoundHandler = (
  req: Request,

  _res: Response,
  next: NextFunction
): void => {
  const error = new AppError(
    `Not found - ${req.originalUrl}`,
    404,
    true,
    'NOT_FOUND'
  );
  next(error);
};
