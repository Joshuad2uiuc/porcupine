import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { IntWithAggregatesFilterSchema } from './IntWithAggregatesFilterSchema';
import { StringWithAggregatesFilterSchema } from './StringWithAggregatesFilterSchema';
import { DateTimeWithAggregatesFilterSchema } from './DateTimeWithAggregatesFilterSchema';

export const LibraryItemScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.LibraryItemScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => LibraryItemScalarWhereWithAggregatesInputSchema), z.lazy(() => LibraryItemScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => LibraryItemScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => LibraryItemScalarWhereWithAggregatesInputSchema), z.lazy(() => LibraryItemScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema), z.number() ]).optional(),
  userId: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema), z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema), z.coerce.date() ]).optional(),
}).strict();

export default LibraryItemScalarWhereWithAggregatesInputSchema;
