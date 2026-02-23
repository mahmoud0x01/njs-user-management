import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from '../utils/app-error';

/**
 * Middleware factory that validates `req.body` against a Zod schema.
 */
export const validate = (schema: ZodSchema) => {
    return (req: Request, _res: Response, next: NextFunction): void => {
        try {
            req.body = schema.parse(req.body);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const messages = error.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`);
                next(new AppError(`Validation error: ${messages.join('; ')}`, 400));
            } else {
                next(error);
            }
        }
    };
};
