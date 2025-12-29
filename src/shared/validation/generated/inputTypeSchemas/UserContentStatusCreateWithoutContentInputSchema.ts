import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ReadingStatusSchema } from './ReadingStatusSchema';
import { UserCreateNestedOneWithoutContentStatusesInputSchema } from './UserCreateNestedOneWithoutContentStatusesInputSchema';

export const UserContentStatusCreateWithoutContentInputSchema: z.ZodType<Prisma.UserContentStatusCreateWithoutContentInput> = z.object({
  status: z.lazy(() => ReadingStatusSchema),
  progress: z.number().optional().nullable(),
  startedAt: z.coerce.date().optional().nullable(),
  completedAt: z.coerce.date().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutContentStatusesInputSchema),
}).strict();

export default UserContentStatusCreateWithoutContentInputSchema;
