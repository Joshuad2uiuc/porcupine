import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringWithAggregatesFilterSchema } from './StringWithAggregatesFilterSchema';
import { DateTimeWithAggregatesFilterSchema } from './DateTimeWithAggregatesFilterSchema';
import { EnumDomainTypeWithAggregatesFilterSchema } from './EnumDomainTypeWithAggregatesFilterSchema';
import { DomainTypeSchema } from './DomainTypeSchema';
import { EnumDomainStatusWithAggregatesFilterSchema } from './EnumDomainStatusWithAggregatesFilterSchema';
import { DomainStatusSchema } from './DomainStatusSchema';
import { BoolWithAggregatesFilterSchema } from './BoolWithAggregatesFilterSchema';
import { DateTimeNullableWithAggregatesFilterSchema } from './DateTimeNullableWithAggregatesFilterSchema';
import { StringNullableWithAggregatesFilterSchema } from './StringNullableWithAggregatesFilterSchema';

export const DomainScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.DomainScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => DomainScalarWhereWithAggregatesInputSchema), z.lazy(() => DomainScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => DomainScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => DomainScalarWhereWithAggregatesInputSchema), z.lazy(() => DomainScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  name: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema), z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema), z.coerce.date() ]).optional(),
  type: z.union([ z.lazy(() => EnumDomainTypeWithAggregatesFilterSchema), z.lazy(() => DomainTypeSchema) ]).optional(),
  status: z.union([ z.lazy(() => EnumDomainStatusWithAggregatesFilterSchema), z.lazy(() => DomainStatusSchema) ]).optional(),
  isBlocked: z.union([ z.lazy(() => BoolWithAggregatesFilterSchema), z.boolean() ]).optional(),
  blockedAt: z.union([ z.lazy(() => DateTimeNullableWithAggregatesFilterSchema), z.coerce.date() ]).optional().nullable(),
  blockedBy: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema), z.string() ]).optional().nullable(),
  blockReason: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema), z.string() ]).optional().nullable(),
}).strict();

export default DomainScalarWhereWithAggregatesInputSchema;
