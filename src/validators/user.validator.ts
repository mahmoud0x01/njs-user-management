import { z } from 'zod';

export const blockUserSchema = z.object({
    isActive: z.boolean({ message: 'isActive field is required' }),
});

export type BlockUserInput = z.infer<typeof blockUserSchema>;
