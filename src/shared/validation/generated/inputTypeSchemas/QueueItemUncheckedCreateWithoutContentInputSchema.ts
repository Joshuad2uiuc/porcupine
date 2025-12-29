import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const QueueItemUncheckedCreateWithoutContentInputSchema: z.ZodType<Prisma.QueueItemUncheckedCreateWithoutContentInput> = z.object({
  id: z.number().optional(),
  queueId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date().optional(),
}).strict();

export default QueueItemUncheckedCreateWithoutContentInputSchema;
