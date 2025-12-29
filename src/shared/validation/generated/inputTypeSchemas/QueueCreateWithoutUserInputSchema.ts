import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemCreateNestedManyWithoutQueueInputSchema } from './QueueItemCreateNestedManyWithoutQueueInputSchema';

export const QueueCreateWithoutUserInputSchema: z.ZodType<Prisma.QueueCreateWithoutUserInput> = z.object({
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  items: z.lazy(() => QueueItemCreateNestedManyWithoutQueueInputSchema).optional(),
}).strict();

export default QueueCreateWithoutUserInputSchema;
