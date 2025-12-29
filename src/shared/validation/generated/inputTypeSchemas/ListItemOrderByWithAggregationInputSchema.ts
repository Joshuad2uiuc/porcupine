import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { ListItemCountOrderByAggregateInputSchema } from './ListItemCountOrderByAggregateInputSchema';
import { ListItemAvgOrderByAggregateInputSchema } from './ListItemAvgOrderByAggregateInputSchema';
import { ListItemMaxOrderByAggregateInputSchema } from './ListItemMaxOrderByAggregateInputSchema';
import { ListItemMinOrderByAggregateInputSchema } from './ListItemMinOrderByAggregateInputSchema';
import { ListItemSumOrderByAggregateInputSchema } from './ListItemSumOrderByAggregateInputSchema';

export const ListItemOrderByWithAggregationInputSchema: z.ZodType<Prisma.ListItemOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  listId: z.lazy(() => SortOrderSchema).optional(),
  contentId: z.lazy(() => SortOrderSchema).optional(),
  position: z.lazy(() => SortOrderSchema).optional(),
  addedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => ListItemCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => ListItemAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => ListItemMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => ListItemMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => ListItemSumOrderByAggregateInputSchema).optional(),
}).strict();

export default ListItemOrderByWithAggregationInputSchema;
