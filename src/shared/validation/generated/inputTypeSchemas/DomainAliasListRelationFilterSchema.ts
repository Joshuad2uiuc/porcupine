import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainAliasWhereInputSchema } from './DomainAliasWhereInputSchema';

export const DomainAliasListRelationFilterSchema: z.ZodType<Prisma.DomainAliasListRelationFilter> = z.object({
  every: z.lazy(() => DomainAliasWhereInputSchema).optional(),
  some: z.lazy(() => DomainAliasWhereInputSchema).optional(),
  none: z.lazy(() => DomainAliasWhereInputSchema).optional(),
}).strict();

export default DomainAliasListRelationFilterSchema;
