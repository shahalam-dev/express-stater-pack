import { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger';
import { NotFoundError, ValidationError } from '../errors';
import { asyncHandler } from '../middlewares';
import { findAllUsers, findUserById } from '../services/user.service';

// Custom extended request interface
interface ExtendedRequest extends Request {
  requestId: string;
  startTime: number;
}

// Example of using async handler wrapper
export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const extendedReq = req as ExtendedRequest;

  logger.info('Getting all users', { requestId: extendedReq.requestId });

  const users = await findAllUsers();

  logger.info('Successfully retrieved users', {
    requestId: extendedReq.requestId,
    count: users.length,
  });

  res.status(200).json({
    success: true,
    data: users,
    meta: {
      total: users.length,
      timestamp: new Date().toISOString(),
    },
  });
});

// Example of throwing custom errors
export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const extendedReq = req as ExtendedRequest;
  const { id } = req.params;

  // Validation example
  if (!id) {
    throw new ValidationError('User ID is required');
  }

  if (isNaN(Number(id))) {
    throw new ValidationError('User ID must be a valid number');
  }

  logger.info('Getting user by ID', {
    requestId: extendedReq.requestId,
    userId: id,
  });

  const user = await findUserById(Number(id));

  if (!user) {
    throw new NotFoundError(`User with ID ${id}`);
  }

  logger.info('Successfully retrieved user', {
    requestId: extendedReq.requestId,
    userId: id,
  });

  res.status(200).json({
    success: true,
    data: user,
    meta: {
      timestamp: new Date().toISOString(),
    },
  });
});

// Example of error handling without async handler (manual try-catch)
export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const extendedReq = req as ExtendedRequest;
    const { name, email } = req.body;

    // Validation
    if (!name || !email) {
      throw new ValidationError('Name and email are required');
    }

    logger.info('Creating new user', {
      requestId: extendedReq.requestId,
      userData: { name, email },
    });

    // Simulate user creation (in real app, this would be database operation)
    const newUser = {
      id: Math.floor(Math.random() * 1000),
      name,
      email,
      createdAt: new Date().toISOString(),
    };

    logger.info('Successfully created user', {
      requestId: extendedReq.requestId,
      userId: newUser.id,
    });

    res.status(201).json({
      success: true,
      data: newUser,
      message: 'User created successfully',
    });
  } catch (error) {
    const extendedReq = req as ExtendedRequest;

    logger.error('Error creating user', {
      requestId: extendedReq.requestId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    next(error);
  }
};
