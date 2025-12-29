import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const QueueItemCreateManyContentInputSchema: z.ZodType<Prisma.QueueItemCreateManyContentInput> = z.object({
  id: z.number().optional(),
  queueId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date().optional(),
}).strict();

export default QueueItemCreateManyContentInputSchema;
