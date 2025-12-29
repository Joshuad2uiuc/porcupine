import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ReadingStatusSchema } from './ReadingStatusSchema';
import { ContentCreateNestedOneWithoutUserStatusesInputSchema } from './ContentCreateNestedOneWithoutUserStatusesInputSchema';
import { UserCreateNestedOneWithoutContentStatusesInputSchema } from './UserCreateNestedOneWithoutContentStatusesInputSchema';

export const UserContentStatusCreateInputSchema: z.ZodType<Prisma.UserContentStatusCreateInput> = z.object({
  status: z.lazy(() => ReadingStatusSchema),
  progress: z.number().optional().nullable(),
  startedAt: z.coerce.date().optional().nullable(),
  completedAt: z.coerce.date().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  content: z.lazy(() => ContentCreateNestedOneWithoutUserStatusesInputSchema),
  user: z.lazy(() => UserCreateNestedOneWithoutContentStatusesInputSchema),
}).strict();

export default UserContentStatusCreateInputSchema;
