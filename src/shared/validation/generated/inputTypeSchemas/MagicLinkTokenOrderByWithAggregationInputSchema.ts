import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { SortOrderInputSchema } from './SortOrderInputSchema';
import { MagicLinkTokenCountOrderByAggregateInputSchema } from './MagicLinkTokenCountOrderByAggregateInputSchema';
import { MagicLinkTokenMaxOrderByAggregateInputSchema } from './MagicLinkTokenMaxOrderByAggregateInputSchema';
import { MagicLinkTokenMinOrderByAggregateInputSchema } from './MagicLinkTokenMinOrderByAggregateInputSchema';

export const MagicLinkTokenOrderByWithAggregationInputSchema: z.ZodType<Prisma.MagicLinkTokenOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  email: z.lazy(() => SortOrderSchema).optional(),
  tokenHash: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  expiresAt: z.lazy(() => SortOrderSchema).optional(),
  usedAt: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  _count: z.lazy(() => MagicLinkTokenCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => MagicLinkTokenMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => MagicLinkTokenMinOrderByAggregateInputSchema).optional(),
}).strict();

export default MagicLinkTokenOrderByWithAggregationInputSchema;
