import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { FollowCountOrderByAggregateInputSchema } from './FollowCountOrderByAggregateInputSchema';
import { FollowAvgOrderByAggregateInputSchema } from './FollowAvgOrderByAggregateInputSchema';
import { FollowMaxOrderByAggregateInputSchema } from './FollowMaxOrderByAggregateInputSchema';
import { FollowMinOrderByAggregateInputSchema } from './FollowMinOrderByAggregateInputSchema';
import { FollowSumOrderByAggregateInputSchema } from './FollowSumOrderByAggregateInputSchema';

export const FollowOrderByWithAggregationInputSchema: z.ZodType<Prisma.FollowOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  followerId: z.lazy(() => SortOrderSchema).optional(),
  followingId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => FollowCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => FollowAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => FollowMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => FollowMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => FollowSumOrderByAggregateInputSchema).optional(),
}).strict();

export default FollowOrderByWithAggregationInputSchema;
