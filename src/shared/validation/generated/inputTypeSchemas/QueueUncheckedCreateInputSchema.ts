import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemUncheckedCreateNestedManyWithoutQueueInputSchema } from './QueueItemUncheckedCreateNestedManyWithoutQueueInputSchema';

export const QueueUncheckedCreateInputSchema: z.ZodType<Prisma.QueueUncheckedCreateInput> = z.object({
  id: z.string().optional(),
  userId: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  items: z.lazy(() => QueueItemUncheckedCreateNestedManyWithoutQueueInputSchema).optional(),
}).strict();

export default QueueUncheckedCreateInputSchema;
