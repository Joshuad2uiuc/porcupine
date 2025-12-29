import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { SortOrderInputSchema } from './SortOrderInputSchema';
import { UserContentStatusCountOrderByAggregateInputSchema } from './UserContentStatusCountOrderByAggregateInputSchema';
import { UserContentStatusAvgOrderByAggregateInputSchema } from './UserContentStatusAvgOrderByAggregateInputSchema';
import { UserContentStatusMaxOrderByAggregateInputSchema } from './UserContentStatusMaxOrderByAggregateInputSchema';
import { UserContentStatusMinOrderByAggregateInputSchema } from './UserContentStatusMinOrderByAggregateInputSchema';
import { UserContentStatusSumOrderByAggregateInputSchema } from './UserContentStatusSumOrderByAggregateInputSchema';

export const UserContentStatusOrderByWithAggregationInputSchema: z.ZodType<Prisma.UserContentStatusOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  contentId: z.lazy(() => SortOrderSchema).optional(),
  status: z.lazy(() => SortOrderSchema).optional(),
  progress: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  startedAt: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  completedAt: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => UserContentStatusCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => UserContentStatusAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => UserContentStatusMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => UserContentStatusMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => UserContentStatusSumOrderByAggregateInputSchema).optional(),
}).strict();

export default UserContentStatusOrderByWithAggregationInputSchema;
