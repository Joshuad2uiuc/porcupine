import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { SortOrderInputSchema } from './SortOrderInputSchema';
import { ContentOrderByRelationAggregateInputSchema } from './ContentOrderByRelationAggregateInputSchema';
import { UserOrderByWithRelationInputSchema } from './UserOrderByWithRelationInputSchema';
import { DomainAliasOrderByRelationAggregateInputSchema } from './DomainAliasOrderByRelationAggregateInputSchema';

export const DomainOrderByWithRelationInputSchema: z.ZodType<Prisma.DomainOrderByWithRelationInput> = z.object({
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
  contents: z.lazy(() => ContentOrderByRelationAggregateInputSchema).optional(),
  blocker: z.lazy(() => UserOrderByWithRelationInputSchema).optional(),
  aliases: z.lazy(() => DomainAliasOrderByRelationAggregateInputSchema).optional(),
}).strict();

export default DomainOrderByWithRelationInputSchema;
