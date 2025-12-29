import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainAliasWhereInputSchema } from './DomainAliasWhereInputSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { DomainScalarRelationFilterSchema } from './DomainScalarRelationFilterSchema';
import { DomainWhereInputSchema } from './DomainWhereInputSchema';

export const DomainAliasWhereUniqueInputSchema: z.ZodType<Prisma.DomainAliasWhereUniqueInput> = z.union([
  z.object({
    id: z.string(),
    alias: z.string(),
  }),
  z.object({
    id: z.string(),
  }),
  z.object({
    alias: z.string(),
  }),
])
.and(z.object({
  id: z.string().optional(),
  alias: z.string().optional(),
  AND: z.union([ z.lazy(() => DomainAliasWhereInputSchema), z.lazy(() => DomainAliasWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => DomainAliasWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => DomainAliasWhereInputSchema), z.lazy(() => DomainAliasWhereInputSchema).array() ]).optional(),
  domainId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  domain: z.union([ z.lazy(() => DomainScalarRelationFilterSchema), z.lazy(() => DomainWhereInputSchema) ]).optional(),
}).strict());

export default DomainAliasWhereUniqueInputSchema;
