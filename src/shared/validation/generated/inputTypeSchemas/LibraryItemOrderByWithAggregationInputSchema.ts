import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { LibraryItemCountOrderByAggregateInputSchema } from './LibraryItemCountOrderByAggregateInputSchema';
import { LibraryItemAvgOrderByAggregateInputSchema } from './LibraryItemAvgOrderByAggregateInputSchema';
import { LibraryItemMaxOrderByAggregateInputSchema } from './LibraryItemMaxOrderByAggregateInputSchema';
import { LibraryItemMinOrderByAggregateInputSchema } from './LibraryItemMinOrderByAggregateInputSchema';
import { LibraryItemSumOrderByAggregateInputSchema } from './LibraryItemSumOrderByAggregateInputSchema';

export const LibraryItemOrderByWithAggregationInputSchema: z.ZodType<Prisma.LibraryItemOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  contentId: z.lazy(() => SortOrderSchema).optional(),
  addedAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => LibraryItemCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => LibraryItemAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => LibraryItemMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => LibraryItemMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => LibraryItemSumOrderByAggregateInputSchema).optional(),
}).strict();

export default LibraryItemOrderByWithAggregationInputSchema;
