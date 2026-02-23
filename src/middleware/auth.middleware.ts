import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/app-error';
import prisma from '../config/prisma';

export interface JwtPayload {
    userId: string;
    role: string;
}

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                role: string;
            };
        }
    }
}

/**
 * Verifies the JWT token from the Authorization header
 * and attaches the decoded user data to `req.user`.
 */
export const authenticate = async (
    req: Request,
    _res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('Authentication required. Please provide a valid token.', 401);
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

        // Verify that the user still exists and is active
        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true, role: true, isActive: true },
        });

        if (!user) {
            throw new AppError('User belonging to this token no longer exists.', 401);
        }

        if (!user.isActive) {
            throw new AppError('Your account has been blocked. Please contact an administrator.', 403);
        }

        req.user = { id: user.id, role: user.role };
        next();
    } catch (error) {
        if (error instanceof AppError) {
            next(error);
        } else if (error instanceof jwt.JsonWebTokenError) {
            next(new AppError('Invalid token. Please log in again.', 401));
        } else if (error instanceof jwt.TokenExpiredError) {
            next(new AppError('Token has expired. Please log in again.', 401));
        } else {
            next(error);
        }
    }
};

/**
 * Authorization middleware factory.
 * Restricts access to users with specific roles.
 */
export const authorize = (...roles: string[]) => {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) {
            return next(new AppError('Authentication required.', 401));
        }

        if (!roles.includes(req.user.role)) {
            return next(new AppError('You do not have permission to perform this action.', 403));
        }

        next();
    };
};
