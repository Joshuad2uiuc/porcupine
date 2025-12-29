import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { ContentOrderByRelationAggregateInputSchema } from './ContentOrderByRelationAggregateInputSchema';

export const AuthorOrderByWithRelationInputSchema: z.ZodType<Prisma.AuthorOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  contents: z.lazy(() => ContentOrderByRelationAggregateInputSchema).optional(),
}).strict();

export default AuthorOrderByWithRelationInputSchema;
