import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { DomainAliasCountOrderByAggregateInputSchema } from './DomainAliasCountOrderByAggregateInputSchema';
import { DomainAliasMaxOrderByAggregateInputSchema } from './DomainAliasMaxOrderByAggregateInputSchema';
import { DomainAliasMinOrderByAggregateInputSchema } from './DomainAliasMinOrderByAggregateInputSchema';

export const DomainAliasOrderByWithAggregationInputSchema: z.ZodType<Prisma.DomainAliasOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  domainId: z.lazy(() => SortOrderSchema).optional(),
  alias: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => DomainAliasCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => DomainAliasMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => DomainAliasMinOrderByAggregateInputSchema).optional(),
}).strict();

export default DomainAliasOrderByWithAggregationInputSchema;
