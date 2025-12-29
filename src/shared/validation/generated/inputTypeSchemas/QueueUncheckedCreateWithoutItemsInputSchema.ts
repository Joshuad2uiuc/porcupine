import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const QueueUncheckedCreateWithoutItemsInputSchema: z.ZodType<Prisma.QueueUncheckedCreateWithoutItemsInput> = z.object({
  id: z.string().optional(),
  userId: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
}).strict();

export default QueueUncheckedCreateWithoutItemsInputSchema;
