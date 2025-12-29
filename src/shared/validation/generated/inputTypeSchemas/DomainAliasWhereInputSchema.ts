import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { DomainScalarRelationFilterSchema } from './DomainScalarRelationFilterSchema';
import { DomainWhereInputSchema } from './DomainWhereInputSchema';

export const DomainAliasWhereInputSchema: z.ZodType<Prisma.DomainAliasWhereInput> = z.object({
  AND: z.union([ z.lazy(() => DomainAliasWhereInputSchema), z.lazy(() => DomainAliasWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => DomainAliasWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => DomainAliasWhereInputSchema), z.lazy(() => DomainAliasWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  domainId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  alias: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  domain: z.union([ z.lazy(() => DomainScalarRelationFilterSchema), z.lazy(() => DomainWhereInputSchema) ]).optional(),
}).strict();

export default DomainAliasWhereInputSchema;
