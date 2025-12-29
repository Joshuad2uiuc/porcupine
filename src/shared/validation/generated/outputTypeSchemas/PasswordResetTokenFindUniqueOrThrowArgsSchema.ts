import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PasswordResetTokenWhereUniqueInputSchema } from '../inputTypeSchemas/PasswordResetTokenWhereUniqueInputSchema'

export const PasswordResetTokenFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.PasswordResetTokenFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: PasswordResetTokenWhereUniqueInputSchema, 
}).strict();

export default PasswordResetTokenFindUniqueOrThrowArgsSchema;
