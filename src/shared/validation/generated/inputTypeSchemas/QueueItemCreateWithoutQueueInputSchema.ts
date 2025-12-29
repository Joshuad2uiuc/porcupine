import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateNestedOneWithoutQueueItemsInputSchema } from './ContentCreateNestedOneWithoutQueueItemsInputSchema';

export const QueueItemCreateWithoutQueueInputSchema: z.ZodType<Prisma.QueueItemCreateWithoutQueueInput> = z.object({
  position: z.string(),
  addedAt: z.coerce.date().optional(),
  content: z.lazy(() => ContentCreateNestedOneWithoutQueueItemsInputSchema),
}).strict();

export default QueueItemCreateWithoutQueueInputSchema;
