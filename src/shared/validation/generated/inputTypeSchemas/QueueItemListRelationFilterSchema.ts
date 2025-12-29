import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemWhereInputSchema } from './QueueItemWhereInputSchema';

export const QueueItemListRelationFilterSchema: z.ZodType<Prisma.QueueItemListRelationFilter> = z.object({
  every: z.lazy(() => QueueItemWhereInputSchema).optional(),
  some: z.lazy(() => QueueItemWhereInputSchema).optional(),
  none: z.lazy(() => QueueItemWhereInputSchema).optional(),
}).strict();

export default QueueItemListRelationFilterSchema;
