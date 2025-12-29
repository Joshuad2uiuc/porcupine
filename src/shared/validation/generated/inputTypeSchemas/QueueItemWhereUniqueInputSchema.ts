import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemQueueIdContentIdCompoundUniqueInputSchema } from './QueueItemQueueIdContentIdCompoundUniqueInputSchema';
import { QueueItemWhereInputSchema } from './QueueItemWhereInputSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { ContentScalarRelationFilterSchema } from './ContentScalarRelationFilterSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { QueueScalarRelationFilterSchema } from './QueueScalarRelationFilterSchema';
import { QueueWhereInputSchema } from './QueueWhereInputSchema';

export const QueueItemWhereUniqueInputSchema: z.ZodType<Prisma.QueueItemWhereUniqueInput> = z.union([
  z.object({
    id: z.number(),
    queueId_contentId: z.lazy(() => QueueItemQueueIdContentIdCompoundUniqueInputSchema),
  }),
  z.object({
    id: z.number(),
  }),
  z.object({
    queueId_contentId: z.lazy(() => QueueItemQueueIdContentIdCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.number().optional(),
  queueId_contentId: z.lazy(() => QueueItemQueueIdContentIdCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => QueueItemWhereInputSchema), z.lazy(() => QueueItemWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => QueueItemWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => QueueItemWhereInputSchema), z.lazy(() => QueueItemWhereInputSchema).array() ]).optional(),
  queueId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  position: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  content: z.union([ z.lazy(() => ContentScalarRelationFilterSchema), z.lazy(() => ContentWhereInputSchema) ]).optional(),
  queue: z.union([ z.lazy(() => QueueScalarRelationFilterSchema), z.lazy(() => QueueWhereInputSchema) ]).optional(),
}).strict());

export default QueueItemWhereUniqueInputSchema;
