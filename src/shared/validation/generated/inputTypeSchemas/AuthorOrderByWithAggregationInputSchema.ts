import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { AuthorCountOrderByAggregateInputSchema } from './AuthorCountOrderByAggregateInputSchema';
import { AuthorMaxOrderByAggregateInputSchema } from './AuthorMaxOrderByAggregateInputSchema';
import { AuthorMinOrderByAggregateInputSchema } from './AuthorMinOrderByAggregateInputSchema';

export const AuthorOrderByWithAggregationInputSchema: z.ZodType<Prisma.AuthorOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => AuthorCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => AuthorMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => AuthorMinOrderByAggregateInputSchema).optional(),
}).strict();

export default AuthorOrderByWithAggregationInputSchema;
