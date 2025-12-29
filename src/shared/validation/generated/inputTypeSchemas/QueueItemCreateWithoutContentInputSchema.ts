import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueCreateNestedOneWithoutItemsInputSchema } from './QueueCreateNestedOneWithoutItemsInputSchema';

export const QueueItemCreateWithoutContentInputSchema: z.ZodType<Prisma.QueueItemCreateWithoutContentInput> = z.object({
  position: z.string(),
  addedAt: z.coerce.date().optional(),
  queue: z.lazy(() => QueueCreateNestedOneWithoutItemsInputSchema),
}).strict();

export default QueueItemCreateWithoutContentInputSchema;
