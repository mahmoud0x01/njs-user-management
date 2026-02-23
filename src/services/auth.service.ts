import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma';
import { env } from '../config/env';
import { AppError } from '../utils/app-error';
import { RegisterInput, LoginInput } from '../validators/auth.validator';
import { JwtPayload } from '../middleware/auth.middleware';

const SALT_ROUNDS = 12;

/**
 * Generates a JWT token for the given user.
 */
const generateToken = (userId: string, role: string): string => {
    const payload: JwtPayload = { userId, role };
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN as string,
    } as jwt.SignOptions);
};

/**
 * Registers a new user.
 * - Checks for email uniqueness.
 * - Hashes the password.
 * - Creates the user in the database.
 * - Returns the user data (without password) and a JWT token.
 */
export const register = async (data: RegisterInput) => {
    const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
    });

    if (existingUser) {
        throw new AppError('A user with this email already exists.', 409);
    }

    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

    const user = await prisma.user.create({
        data: {
            fullName: data.fullName,
            dateOfBirth: data.dateOfBirth,
            email: data.email,
            password: hashedPassword,
        },
        select: {
            id: true,
            fullName: true,
            dateOfBirth: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
        },
    });

    const token = generateToken(user.id, user.role);

    return { user, token };
};

/**
 * Authenticates a user with email and password.
 * - Verifies credentials.
 * - Checks that the account is active.
 * - Returns the user data (without password) and a JWT token.
 */
export const login = async (data: LoginInput) => {
    const user = await prisma.user.findUnique({
        where: { email: data.email },
    });

    if (!user) {
        throw new AppError('Invalid email or password.', 401);
    }

    if (!user.isActive) {
        throw new AppError('Your account has been blocked. Please contact an administrator.', 403);
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
        throw new AppError('Invalid email or password.', 401);
    }

    const token = generateToken(user.id, user.role);

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
};
