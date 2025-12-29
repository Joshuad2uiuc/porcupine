import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const DomainCountOrderByAggregateInputSchema: z.ZodType<Prisma.DomainCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  status: z.lazy(() => SortOrderSchema).optional(),
  isBlocked: z.lazy(() => SortOrderSchema).optional(),
  blockedAt: z.lazy(() => SortOrderSchema).optional(),
  blockedBy: z.lazy(() => SortOrderSchema).optional(),
  blockReason: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default DomainCountOrderByAggregateInputSchema;
