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
import { ContentListRelationFilterSchema } from './ContentListRelationFilterSchema';
import { UserNullableScalarRelationFilterSchema } from './UserNullableScalarRelationFilterSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { DomainAliasListRelationFilterSchema } from './DomainAliasListRelationFilterSchema';

export const DomainWhereInputSchema: z.ZodType<Prisma.DomainWhereInput> = z.object({
  AND: z.union([ z.lazy(() => DomainWhereInputSchema), z.lazy(() => DomainWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => DomainWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => DomainWhereInputSchema), z.lazy(() => DomainWhereInputSchema).array() ]).optional(),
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
  contents: z.lazy(() => ContentListRelationFilterSchema).optional(),
  blocker: z.union([ z.lazy(() => UserNullableScalarRelationFilterSchema), z.lazy(() => UserWhereInputSchema) ]).optional().nullable(),
  aliases: z.lazy(() => DomainAliasListRelationFilterSchema).optional(),
}).strict();

export default DomainWhereInputSchema;
