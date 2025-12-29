import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PasswordResetTokenWhereUniqueInputSchema } from '../inputTypeSchemas/PasswordResetTokenWhereUniqueInputSchema'

export const PasswordResetTokenDeleteArgsSchema: z.ZodType<Omit<Prisma.PasswordResetTokenDeleteArgs, "select" | "include">> = z.object({
  where: PasswordResetTokenWhereUniqueInputSchema, 
}).strict();

export default PasswordResetTokenDeleteArgsSchema;
