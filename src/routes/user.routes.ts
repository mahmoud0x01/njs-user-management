import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

// All user routes require authentication
router.use(authenticate);

// GET /api/users — list all users (admin only)
router.get('/', authorize('ADMIN'), userController.getAllUsers);

// GET /api/users/:id — get user by ID (admin or self)
router.get('/:id', userController.getUserById);

// PATCH /api/users/:id/block — block user (admin or self)
router.patch('/:id/block', userController.blockUser);

export default router;
