import { Router } from 'express';
import {
  getUsers,
  getUserById,
  createUser,
} from '../controllers/user.controller';

const router = Router();

// GET /api/users - Get all users
router.get('/', getUsers);

// GET /api/users/:id - Get user by ID
router.get('/:id', getUserById);

// POST /api/users - Create new user
router.post('/', createUser);

export default router;
