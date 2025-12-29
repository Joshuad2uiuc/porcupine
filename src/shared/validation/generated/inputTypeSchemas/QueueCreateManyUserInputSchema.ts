import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const QueueCreateManyUserInputSchema: z.ZodType<Prisma.QueueCreateManyUserInput> = z.object({
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
}).strict();

export default QueueCreateManyUserInputSchema;
