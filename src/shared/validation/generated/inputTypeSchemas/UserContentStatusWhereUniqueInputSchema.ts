import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusUserIdContentIdCompoundUniqueInputSchema } from './UserContentStatusUserIdContentIdCompoundUniqueInputSchema';
import { UserContentStatusWhereInputSchema } from './UserContentStatusWhereInputSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { EnumReadingStatusFilterSchema } from './EnumReadingStatusFilterSchema';
import { ReadingStatusSchema } from './ReadingStatusSchema';
import { IntNullableFilterSchema } from './IntNullableFilterSchema';
import { DateTimeNullableFilterSchema } from './DateTimeNullableFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { ContentScalarRelationFilterSchema } from './ContentScalarRelationFilterSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { UserScalarRelationFilterSchema } from './UserScalarRelationFilterSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const UserContentStatusWhereUniqueInputSchema: z.ZodType<Prisma.UserContentStatusWhereUniqueInput> = z.union([
  z.object({
    id: z.number(),
    userId_contentId: z.lazy(() => UserContentStatusUserIdContentIdCompoundUniqueInputSchema),
  }),
  z.object({
    id: z.number(),
  }),
  z.object({
    userId_contentId: z.lazy(() => UserContentStatusUserIdContentIdCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.number().optional(),
  userId_contentId: z.lazy(() => UserContentStatusUserIdContentIdCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => UserContentStatusWhereInputSchema), z.lazy(() => UserContentStatusWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserContentStatusWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserContentStatusWhereInputSchema), z.lazy(() => UserContentStatusWhereInputSchema).array() ]).optional(),
  userId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  status: z.union([ z.lazy(() => EnumReadingStatusFilterSchema), z.lazy(() => ReadingStatusSchema) ]).optional(),
  progress: z.union([ z.lazy(() => IntNullableFilterSchema), z.number() ]).optional().nullable(),
  startedAt: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
  completedAt: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  content: z.union([ z.lazy(() => ContentScalarRelationFilterSchema), z.lazy(() => ContentWhereInputSchema) ]).optional(),
  user: z.union([ z.lazy(() => UserScalarRelationFilterSchema), z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict());

export default UserContentStatusWhereUniqueInputSchema;
