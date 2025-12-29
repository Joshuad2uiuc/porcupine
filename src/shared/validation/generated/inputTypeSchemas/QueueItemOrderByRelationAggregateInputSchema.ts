import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const QueueItemOrderByRelationAggregateInputSchema: z.ZodType<Prisma.QueueItemOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default QueueItemOrderByRelationAggregateInputSchema;
