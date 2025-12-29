import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';

export const DomainAliasScalarWhereInputSchema: z.ZodType<Prisma.DomainAliasScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => DomainAliasScalarWhereInputSchema), z.lazy(() => DomainAliasScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => DomainAliasScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => DomainAliasScalarWhereInputSchema), z.lazy(() => DomainAliasScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  domainId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  alias: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
}).strict();

export default DomainAliasScalarWhereInputSchema;
