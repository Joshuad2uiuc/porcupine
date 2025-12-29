import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const QueueItemAvgOrderByAggregateInputSchema: z.ZodType<Prisma.QueueItemAvgOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default QueueItemAvgOrderByAggregateInputSchema;
