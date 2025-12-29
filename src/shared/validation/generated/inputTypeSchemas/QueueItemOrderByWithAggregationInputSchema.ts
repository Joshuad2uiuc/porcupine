import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { QueueItemCountOrderByAggregateInputSchema } from './QueueItemCountOrderByAggregateInputSchema';
import { QueueItemAvgOrderByAggregateInputSchema } from './QueueItemAvgOrderByAggregateInputSchema';
import { QueueItemMaxOrderByAggregateInputSchema } from './QueueItemMaxOrderByAggregateInputSchema';
import { QueueItemMinOrderByAggregateInputSchema } from './QueueItemMinOrderByAggregateInputSchema';
import { QueueItemSumOrderByAggregateInputSchema } from './QueueItemSumOrderByAggregateInputSchema';

export const QueueItemOrderByWithAggregationInputSchema: z.ZodType<Prisma.QueueItemOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  queueId: z.lazy(() => SortOrderSchema).optional(),
  contentId: z.lazy(() => SortOrderSchema).optional(),
  position: z.lazy(() => SortOrderSchema).optional(),
  addedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => QueueItemCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => QueueItemAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => QueueItemMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => QueueItemMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => QueueItemSumOrderByAggregateInputSchema).optional(),
}).strict();

export default QueueItemOrderByWithAggregationInputSchema;
