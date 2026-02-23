import { Request, Response } from 'express';
import { catchAsync } from '../utils/catch-async';
import * as authService from '../services/auth.service';

/**
 * POST /api/auth/register
 * Registers a new user and returns a JWT token.
 */
export const register = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const result = await authService.register(req.body);

    res.status(201).json({
        status: 'success',
        message: 'User registered successfully.',
        data: result,
    });
});

/**
 * POST /api/auth/login
 * Authenticates a user and returns a JWT token.
 */
export const login = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const result = await authService.login(req.body);

    res.status(200).json({
        status: 'success',
        message: 'Login successful.',
        data: result,
    });
});
