import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const QueueItemCreateManyInputSchema: z.ZodType<Prisma.QueueItemCreateManyInput> = z.object({
  id: z.number().optional(),
  queueId: z.string(),
  contentId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date().optional(),
}).strict();

export default QueueItemCreateManyInputSchema;
