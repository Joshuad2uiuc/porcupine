import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { IntFilterSchema } from './IntFilterSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';

export const ListItemScalarWhereInputSchema: z.ZodType<Prisma.ListItemScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => ListItemScalarWhereInputSchema), z.lazy(() => ListItemScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ListItemScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ListItemScalarWhereInputSchema), z.lazy(() => ListItemScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema), z.number() ]).optional(),
  listId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  position: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
}).strict();

export default ListItemScalarWhereInputSchema;
