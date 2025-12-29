import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { IntFilterSchema } from './IntFilterSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { ContentScalarRelationFilterSchema } from './ContentScalarRelationFilterSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { ListScalarRelationFilterSchema } from './ListScalarRelationFilterSchema';
import { ListWhereInputSchema } from './ListWhereInputSchema';

export const ListItemWhereInputSchema: z.ZodType<Prisma.ListItemWhereInput> = z.object({
  AND: z.union([ z.lazy(() => ListItemWhereInputSchema), z.lazy(() => ListItemWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ListItemWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ListItemWhereInputSchema), z.lazy(() => ListItemWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema), z.number() ]).optional(),
  listId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  position: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  content: z.union([ z.lazy(() => ContentScalarRelationFilterSchema), z.lazy(() => ContentWhereInputSchema) ]).optional(),
  list: z.union([ z.lazy(() => ListScalarRelationFilterSchema), z.lazy(() => ListWhereInputSchema) ]).optional(),
}).strict();

export default ListItemWhereInputSchema;
