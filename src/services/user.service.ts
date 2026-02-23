import prisma from '../config/prisma';
import { AppError } from '../utils/app-error';

/** Fields to return for user queries (excludes password). */
const USER_SELECT = {
    id: true,
    fullName: true,
    dateOfBirth: true,
    email: true,
    role: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
} as const;

/**
 * Retrieves a single user by ID.
 * Throws 404 if the user does not exist.
 */
export const getUserById = async (id: string) => {
    const user = await prisma.user.findUnique({
        where: { id },
        select: USER_SELECT,
    });

    if (!user) {
        throw new AppError('User not found.', 404);
    }

    return user;
};

/**
 * Retrieves a paginated list of all users.
 * Only intended for admin access (enforced at the route level).
 */
export const getAllUsers = async (page: number = 1, limit: number = 10) => {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
        prisma.user.findMany({
            select: USER_SELECT,
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' },
        }),
        prisma.user.count(),
    ]);

    return {
        users,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

/**
 * Blocks (deactivates) a user by their ID.
 * Throws 404 if the user does not exist.
 */
export const blockUser = async (id: string) => {
    const user = await prisma.user.findUnique({
        where: { id },
        select: { id: true },
    });

    if (!user) {
        throw new AppError('User not found.', 404);
    }

    const updatedUser = await prisma.user.update({
        where: { id },
        data: { isActive: false },
        select: USER_SELECT,
    });

    return updatedUser;
};
