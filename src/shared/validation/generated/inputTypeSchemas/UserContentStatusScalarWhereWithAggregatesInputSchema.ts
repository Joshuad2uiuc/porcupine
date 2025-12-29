import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { IntWithAggregatesFilterSchema } from './IntWithAggregatesFilterSchema';
import { StringWithAggregatesFilterSchema } from './StringWithAggregatesFilterSchema';
import { EnumReadingStatusWithAggregatesFilterSchema } from './EnumReadingStatusWithAggregatesFilterSchema';
import { ReadingStatusSchema } from './ReadingStatusSchema';
import { IntNullableWithAggregatesFilterSchema } from './IntNullableWithAggregatesFilterSchema';
import { DateTimeNullableWithAggregatesFilterSchema } from './DateTimeNullableWithAggregatesFilterSchema';
import { DateTimeWithAggregatesFilterSchema } from './DateTimeWithAggregatesFilterSchema';

export const UserContentStatusScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.UserContentStatusScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => UserContentStatusScalarWhereWithAggregatesInputSchema), z.lazy(() => UserContentStatusScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserContentStatusScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserContentStatusScalarWhereWithAggregatesInputSchema), z.lazy(() => UserContentStatusScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema), z.number() ]).optional(),
  userId: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  status: z.union([ z.lazy(() => EnumReadingStatusWithAggregatesFilterSchema), z.lazy(() => ReadingStatusSchema) ]).optional(),
  progress: z.union([ z.lazy(() => IntNullableWithAggregatesFilterSchema), z.number() ]).optional().nullable(),
  startedAt: z.union([ z.lazy(() => DateTimeNullableWithAggregatesFilterSchema), z.coerce.date() ]).optional().nullable(),
  completedAt: z.union([ z.lazy(() => DateTimeNullableWithAggregatesFilterSchema), z.coerce.date() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema), z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema), z.coerce.date() ]).optional(),
}).strict();

export default UserContentStatusScalarWhereWithAggregatesInputSchema;
