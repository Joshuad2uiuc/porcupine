import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { SortOrderInputSchema } from './SortOrderInputSchema';
import { QueueCountOrderByAggregateInputSchema } from './QueueCountOrderByAggregateInputSchema';
import { QueueMaxOrderByAggregateInputSchema } from './QueueMaxOrderByAggregateInputSchema';
import { QueueMinOrderByAggregateInputSchema } from './QueueMinOrderByAggregateInputSchema';

export const QueueOrderByWithAggregationInputSchema: z.ZodType<Prisma.QueueOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  deletedAt: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  _count: z.lazy(() => QueueCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => QueueMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => QueueMinOrderByAggregateInputSchema).optional(),
}).strict();

export default QueueOrderByWithAggregationInputSchema;
