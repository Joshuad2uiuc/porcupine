import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PasswordResetTokenCreateInputSchema } from '../inputTypeSchemas/PasswordResetTokenCreateInputSchema'
import { PasswordResetTokenUncheckedCreateInputSchema } from '../inputTypeSchemas/PasswordResetTokenUncheckedCreateInputSchema'

export const PasswordResetTokenCreateArgsSchema: z.ZodType<Omit<Prisma.PasswordResetTokenCreateArgs, "select" | "include">> = z.object({
  data: z.union([ PasswordResetTokenCreateInputSchema, PasswordResetTokenUncheckedCreateInputSchema ]),
}).strict();

export default PasswordResetTokenCreateArgsSchema;
