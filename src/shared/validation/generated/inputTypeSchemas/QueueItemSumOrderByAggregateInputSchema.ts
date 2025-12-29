import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const QueueItemSumOrderByAggregateInputSchema: z.ZodType<Prisma.QueueItemSumOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default QueueItemSumOrderByAggregateInputSchema;
