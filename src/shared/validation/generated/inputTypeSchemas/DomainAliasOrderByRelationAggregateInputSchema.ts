import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const DomainAliasOrderByRelationAggregateInputSchema: z.ZodType<Prisma.DomainAliasOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default DomainAliasOrderByRelationAggregateInputSchema;
