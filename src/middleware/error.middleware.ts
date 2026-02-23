import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error';

/**
 * Global error-handling middleware.
 * Catches all errors and returns a consistent JSON response.
 */
export const errorHandler = (
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            status: 'error',
            message: err.message,
        });
        return;
    }

    // Log unexpected errors
    console.error('❌ Unexpected error:', err);

    res.status(500).json({
        status: 'error',
        message: 'An unexpected internal server error occurred.',
    });
};
