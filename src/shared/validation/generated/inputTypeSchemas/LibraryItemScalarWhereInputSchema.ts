import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { IntFilterSchema } from './IntFilterSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';

export const LibraryItemScalarWhereInputSchema: z.ZodType<Prisma.LibraryItemScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => LibraryItemScalarWhereInputSchema), z.lazy(() => LibraryItemScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => LibraryItemScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => LibraryItemScalarWhereInputSchema), z.lazy(() => LibraryItemScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema), z.number() ]).optional(),
  userId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
}).strict();

export default LibraryItemScalarWhereInputSchema;
