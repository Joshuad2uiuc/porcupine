import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ReadingStatusSchema } from './ReadingStatusSchema';

export const UserContentStatusUncheckedCreateWithoutContentInputSchema: z.ZodType<Prisma.UserContentStatusUncheckedCreateWithoutContentInput> = z.object({
  id: z.number().optional(),
  userId: z.string(),
  status: z.lazy(() => ReadingStatusSchema),
  progress: z.number().optional().nullable(),
  startedAt: z.coerce.date().optional().nullable(),
  completedAt: z.coerce.date().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}).strict();

export default UserContentStatusUncheckedCreateWithoutContentInputSchema;
