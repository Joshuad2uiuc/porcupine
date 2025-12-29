import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const QueueItemUncheckedCreateWithoutQueueInputSchema: z.ZodType<Prisma.QueueItemUncheckedCreateWithoutQueueInput> = z.object({
  id: z.number().optional(),
  contentId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date().optional(),
}).strict();

export default QueueItemUncheckedCreateWithoutQueueInputSchema;
