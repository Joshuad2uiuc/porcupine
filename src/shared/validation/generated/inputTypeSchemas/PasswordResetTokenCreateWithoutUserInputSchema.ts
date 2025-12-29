import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const PasswordResetTokenCreateWithoutUserInputSchema: z.ZodType<Prisma.PasswordResetTokenCreateWithoutUserInput> = z.object({
  id: z.string().optional(),
  email: z.string(),
  tokenHash: z.string(),
  createdAt: z.coerce.date().optional(),
  expiresAt: z.coerce.date(),
  usedAt: z.coerce.date().optional().nullable(),
}).strict();

export default PasswordResetTokenCreateWithoutUserInputSchema;
