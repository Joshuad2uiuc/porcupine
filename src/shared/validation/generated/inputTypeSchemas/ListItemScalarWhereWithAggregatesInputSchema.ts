import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { IntWithAggregatesFilterSchema } from './IntWithAggregatesFilterSchema';
import { StringWithAggregatesFilterSchema } from './StringWithAggregatesFilterSchema';
import { DateTimeWithAggregatesFilterSchema } from './DateTimeWithAggregatesFilterSchema';

export const ListItemScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.ListItemScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => ListItemScalarWhereWithAggregatesInputSchema), z.lazy(() => ListItemScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => ListItemScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ListItemScalarWhereWithAggregatesInputSchema), z.lazy(() => ListItemScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema), z.number() ]).optional(),
  listId: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  position: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema), z.coerce.date() ]).optional(),
}).strict();

export default ListItemScalarWhereWithAggregatesInputSchema;
