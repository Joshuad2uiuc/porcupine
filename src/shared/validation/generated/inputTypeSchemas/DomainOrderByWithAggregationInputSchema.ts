import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { SortOrderInputSchema } from './SortOrderInputSchema';
import { DomainCountOrderByAggregateInputSchema } from './DomainCountOrderByAggregateInputSchema';
import { DomainMaxOrderByAggregateInputSchema } from './DomainMaxOrderByAggregateInputSchema';
import { DomainMinOrderByAggregateInputSchema } from './DomainMinOrderByAggregateInputSchema';

export const DomainOrderByWithAggregationInputSchema: z.ZodType<Prisma.DomainOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  status: z.lazy(() => SortOrderSchema).optional(),
  isBlocked: z.lazy(() => SortOrderSchema).optional(),
  blockedAt: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  blockedBy: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  blockReason: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  _count: z.lazy(() => DomainCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => DomainMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => DomainMinOrderByAggregateInputSchema).optional(),
}).strict();

export default DomainOrderByWithAggregationInputSchema;
