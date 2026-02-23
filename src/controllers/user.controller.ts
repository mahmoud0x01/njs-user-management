import { Request, Response } from 'express';
import { catchAsync } from '../utils/catch-async';
import { AppError } from '../utils/app-error';
import * as userService from '../services/user.service';

/**
 * GET /api/users/:id
 * Returns a user by ID.
 * Access: admin can get any user; regular users can only get themselves.
 */
export const getUserById = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id as string;
    const requestingUser = req.user!;

    // Regular users can only access their own profile
    if (requestingUser.role !== 'ADMIN' && requestingUser.id !== id) {
        throw new AppError('You do not have permission to view this user.', 403);
    }

    const user = await userService.getUserById(id);

    res.status(200).json({
        status: 'success',
        data: { user },
    });
});

/**
 * GET /api/users
 * Returns a paginated list of all users.
 * Access: admin only (enforced via route middleware).
 */
export const getAllUsers = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await userService.getAllUsers(page, limit);

    res.status(200).json({
        status: 'success',
        data: result,
    });
});

/**
 * PATCH /api/users/:id/block
 * Blocks (deactivates) a user.
 * Access: admin can block any user; regular users can only block themselves.
 */
export const blockUser = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id as string;
    const requestingUser = req.user!;

    // Regular users can only block themselves
    if (requestingUser.role !== 'ADMIN' && requestingUser.id !== id) {
        throw new AppError('You do not have permission to block this user.', 403);
    }

    const user = await userService.blockUser(id);

    res.status(200).json({
        status: 'success',
        message: 'User has been blocked successfully.',
        data: { user },
    });
});
