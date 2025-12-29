import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ReadingStatusSchema } from './ReadingStatusSchema';
import { ContentCreateNestedOneWithoutUserStatusesInputSchema } from './ContentCreateNestedOneWithoutUserStatusesInputSchema';

export const UserContentStatusCreateWithoutUserInputSchema: z.ZodType<Prisma.UserContentStatusCreateWithoutUserInput> = z.object({
  status: z.lazy(() => ReadingStatusSchema),
  progress: z.number().optional().nullable(),
  startedAt: z.coerce.date().optional().nullable(),
  completedAt: z.coerce.date().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  content: z.lazy(() => ContentCreateNestedOneWithoutUserStatusesInputSchema),
}).strict();

export default UserContentStatusCreateWithoutUserInputSchema;
