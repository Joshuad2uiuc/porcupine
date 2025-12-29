import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { IntFilterSchema } from './IntFilterSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { EnumReadingStatusFilterSchema } from './EnumReadingStatusFilterSchema';
import { ReadingStatusSchema } from './ReadingStatusSchema';
import { IntNullableFilterSchema } from './IntNullableFilterSchema';
import { DateTimeNullableFilterSchema } from './DateTimeNullableFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';

export const UserContentStatusScalarWhereInputSchema: z.ZodType<Prisma.UserContentStatusScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => UserContentStatusScalarWhereInputSchema), z.lazy(() => UserContentStatusScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserContentStatusScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserContentStatusScalarWhereInputSchema), z.lazy(() => UserContentStatusScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema), z.number() ]).optional(),
  userId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  status: z.union([ z.lazy(() => EnumReadingStatusFilterSchema), z.lazy(() => ReadingStatusSchema) ]).optional(),
  progress: z.union([ z.lazy(() => IntNullableFilterSchema), z.number() ]).optional().nullable(),
  startedAt: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
  completedAt: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
}).strict();

export default UserContentStatusScalarWhereInputSchema;
