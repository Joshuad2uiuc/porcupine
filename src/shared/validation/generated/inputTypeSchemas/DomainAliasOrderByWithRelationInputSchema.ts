import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { DomainOrderByWithRelationInputSchema } from './DomainOrderByWithRelationInputSchema';

export const DomainAliasOrderByWithRelationInputSchema: z.ZodType<Prisma.DomainAliasOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  domainId: z.lazy(() => SortOrderSchema).optional(),
  alias: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  domain: z.lazy(() => DomainOrderByWithRelationInputSchema).optional(),
}).strict();

export default DomainAliasOrderByWithRelationInputSchema;
