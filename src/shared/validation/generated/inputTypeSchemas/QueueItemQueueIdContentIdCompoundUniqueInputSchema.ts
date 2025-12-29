import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const QueueItemQueueIdContentIdCompoundUniqueInputSchema: z.ZodType<Prisma.QueueItemQueueIdContentIdCompoundUniqueInput> = z.object({
  queueId: z.string(),
  contentId: z.string(),
}).strict();

export default QueueItemQueueIdContentIdCompoundUniqueInputSchema;
