import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateNestedOneWithoutPasswordResetTokensInputSchema } from './UserCreateNestedOneWithoutPasswordResetTokensInputSchema';

export const PasswordResetTokenCreateInputSchema: z.ZodType<Prisma.PasswordResetTokenCreateInput> = z.object({
  id: z.string().optional(),
  email: z.string(),
  tokenHash: z.string(),
  createdAt: z.coerce.date().optional(),
  expiresAt: z.coerce.date(),
  usedAt: z.coerce.date().optional().nullable(),
  user: z.lazy(() => UserCreateNestedOneWithoutPasswordResetTokensInputSchema),
}).strict();

export default PasswordResetTokenCreateInputSchema;
