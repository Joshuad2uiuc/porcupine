import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const QueueItemCreateManyQueueInputSchema: z.ZodType<Prisma.QueueItemCreateManyQueueInput> = z.object({
  id: z.number().optional(),
  contentId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date().optional(),
}).strict();

export default QueueItemCreateManyQueueInputSchema;
