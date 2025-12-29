import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueWhereInputSchema } from './QueueWhereInputSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { DateTimeNullableFilterSchema } from './DateTimeNullableFilterSchema';
import { UserScalarRelationFilterSchema } from './UserScalarRelationFilterSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { QueueItemListRelationFilterSchema } from './QueueItemListRelationFilterSchema';

export const QueueWhereUniqueInputSchema: z.ZodType<Prisma.QueueWhereUniqueInput> = z.union([
  z.object({
    id: z.string(),
    userId: z.string(),
  }),
  z.object({
    id: z.string(),
  }),
  z.object({
    userId: z.string(),
  }),
])
.and(z.object({
  id: z.string().optional(),
  userId: z.string().optional(),
  AND: z.union([ z.lazy(() => QueueWhereInputSchema), z.lazy(() => QueueWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => QueueWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => QueueWhereInputSchema), z.lazy(() => QueueWhereInputSchema).array() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  deletedAt: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
  user: z.union([ z.lazy(() => UserScalarRelationFilterSchema), z.lazy(() => UserWhereInputSchema) ]).optional(),
  items: z.lazy(() => QueueItemListRelationFilterSchema).optional(),
}).strict());

export default QueueWhereUniqueInputSchema;
