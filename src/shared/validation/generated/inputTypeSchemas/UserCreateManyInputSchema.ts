import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserRoleSchema } from './UserRoleSchema';

export const UserCreateManyInputSchema: z.ZodType<Prisma.UserCreateManyInput> = z.object({
  id: z.string().optional(),
  email: z.string(),
  name: z.string(),
  handle: z.string(),
  passwordHash: z.string(),
  role: z.lazy(() => UserRoleSchema).optional(),
  createdAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  failedLoginAttempts: z.number().optional(),
  lastFailedLoginAt: z.coerce.date().optional().nullable(),
  lockedUntil: z.coerce.date().optional().nullable(),
}).strict();

export default UserCreateManyInputSchema;
