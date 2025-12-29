import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemListIdContentIdCompoundUniqueInputSchema } from './ListItemListIdContentIdCompoundUniqueInputSchema';
import { ListItemWhereInputSchema } from './ListItemWhereInputSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { ContentScalarRelationFilterSchema } from './ContentScalarRelationFilterSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { ListScalarRelationFilterSchema } from './ListScalarRelationFilterSchema';
import { ListWhereInputSchema } from './ListWhereInputSchema';

export const ListItemWhereUniqueInputSchema: z.ZodType<Prisma.ListItemWhereUniqueInput> = z.union([
  z.object({
    id: z.number(),
    listId_contentId: z.lazy(() => ListItemListIdContentIdCompoundUniqueInputSchema),
  }),
  z.object({
    id: z.number(),
  }),
  z.object({
    listId_contentId: z.lazy(() => ListItemListIdContentIdCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.number().optional(),
  listId_contentId: z.lazy(() => ListItemListIdContentIdCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => ListItemWhereInputSchema), z.lazy(() => ListItemWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ListItemWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ListItemWhereInputSchema), z.lazy(() => ListItemWhereInputSchema).array() ]).optional(),
  listId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  position: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  content: z.union([ z.lazy(() => ContentScalarRelationFilterSchema), z.lazy(() => ContentWhereInputSchema) ]).optional(),
  list: z.union([ z.lazy(() => ListScalarRelationFilterSchema), z.lazy(() => ListWhereInputSchema) ]).optional(),
}).strict());

export default ListItemWhereUniqueInputSchema;
