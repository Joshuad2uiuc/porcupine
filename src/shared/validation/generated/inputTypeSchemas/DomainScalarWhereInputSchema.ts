import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { EnumDomainTypeFilterSchema } from './EnumDomainTypeFilterSchema';
import { DomainTypeSchema } from './DomainTypeSchema';
import { EnumDomainStatusFilterSchema } from './EnumDomainStatusFilterSchema';
import { DomainStatusSchema } from './DomainStatusSchema';
import { BoolFilterSchema } from './BoolFilterSchema';
import { DateTimeNullableFilterSchema } from './DateTimeNullableFilterSchema';
import { StringNullableFilterSchema } from './StringNullableFilterSchema';

export const DomainScalarWhereInputSchema: z.ZodType<Prisma.DomainScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => DomainScalarWhereInputSchema), z.lazy(() => DomainScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => DomainScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => DomainScalarWhereInputSchema), z.lazy(() => DomainScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  type: z.union([ z.lazy(() => EnumDomainTypeFilterSchema), z.lazy(() => DomainTypeSchema) ]).optional(),
  status: z.union([ z.lazy(() => EnumDomainStatusFilterSchema), z.lazy(() => DomainStatusSchema) ]).optional(),
  isBlocked: z.union([ z.lazy(() => BoolFilterSchema), z.boolean() ]).optional(),
  blockedAt: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
  blockedBy: z.union([ z.lazy(() => StringNullableFilterSchema), z.string() ]).optional().nullable(),
  blockReason: z.union([ z.lazy(() => StringNullableFilterSchema), z.string() ]).optional().nullable(),
}).strict();

export default DomainScalarWhereInputSchema;
