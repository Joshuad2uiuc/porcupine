import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateNestedOneWithoutQueueItemsInputSchema } from './ContentCreateNestedOneWithoutQueueItemsInputSchema';
import { QueueCreateNestedOneWithoutItemsInputSchema } from './QueueCreateNestedOneWithoutItemsInputSchema';

export const QueueItemCreateInputSchema: z.ZodType<Prisma.QueueItemCreateInput> = z.object({
  position: z.string(),
  addedAt: z.coerce.date().optional(),
  content: z.lazy(() => ContentCreateNestedOneWithoutQueueItemsInputSchema),
  queue: z.lazy(() => QueueCreateNestedOneWithoutItemsInputSchema),
}).strict();

export default QueueItemCreateInputSchema;
