import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PasswordResetTokenWhereUniqueInputSchema } from '../inputTypeSchemas/PasswordResetTokenWhereUniqueInputSchema'

export const PasswordResetTokenFindUniqueArgsSchema: z.ZodType<Omit<Prisma.PasswordResetTokenFindUniqueArgs, "select" | "include">> = z.object({
  where: PasswordResetTokenWhereUniqueInputSchema, 
}).strict();

export default PasswordResetTokenFindUniqueArgsSchema;
