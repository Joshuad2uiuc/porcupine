import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemUserIdContentIdCompoundUniqueInputSchema } from './LibraryItemUserIdContentIdCompoundUniqueInputSchema';
import { LibraryItemWhereInputSchema } from './LibraryItemWhereInputSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { ContentScalarRelationFilterSchema } from './ContentScalarRelationFilterSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { UserScalarRelationFilterSchema } from './UserScalarRelationFilterSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const LibraryItemWhereUniqueInputSchema: z.ZodType<Prisma.LibraryItemWhereUniqueInput> = z.union([
  z.object({
    id: z.number(),
    userId_contentId: z.lazy(() => LibraryItemUserIdContentIdCompoundUniqueInputSchema),
  }),
  z.object({
    id: z.number(),
  }),
  z.object({
    userId_contentId: z.lazy(() => LibraryItemUserIdContentIdCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.number().optional(),
  userId_contentId: z.lazy(() => LibraryItemUserIdContentIdCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => LibraryItemWhereInputSchema), z.lazy(() => LibraryItemWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => LibraryItemWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => LibraryItemWhereInputSchema), z.lazy(() => LibraryItemWhereInputSchema).array() ]).optional(),
  userId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  content: z.union([ z.lazy(() => ContentScalarRelationFilterSchema), z.lazy(() => ContentWhereInputSchema) ]).optional(),
  user: z.union([ z.lazy(() => UserScalarRelationFilterSchema), z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict());

export default LibraryItemWhereUniqueInputSchema;
