import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { StringNullableFilterSchema } from './StringNullableFilterSchema';
import { EnumContentTypeFilterSchema } from './EnumContentTypeFilterSchema';
import { ContentTypeSchema } from './ContentTypeSchema';
import { IntNullableFilterSchema } from './IntNullableFilterSchema';
import { DateTimeNullableFilterSchema } from './DateTimeNullableFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { AuthorNullableScalarRelationFilterSchema } from './AuthorNullableScalarRelationFilterSchema';
import { AuthorWhereInputSchema } from './AuthorWhereInputSchema';
import { DomainNullableScalarRelationFilterSchema } from './DomainNullableScalarRelationFilterSchema';
import { DomainWhereInputSchema } from './DomainWhereInputSchema';
import { UserNullableScalarRelationFilterSchema } from './UserNullableScalarRelationFilterSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { ContentNullableScalarRelationFilterSchema } from './ContentNullableScalarRelationFilterSchema';
import { ContentListRelationFilterSchema } from './ContentListRelationFilterSchema';
import { LibraryItemListRelationFilterSchema } from './LibraryItemListRelationFilterSchema';
import { ListItemListRelationFilterSchema } from './ListItemListRelationFilterSchema';
import { PostListRelationFilterSchema } from './PostListRelationFilterSchema';
import { QueueItemListRelationFilterSchema } from './QueueItemListRelationFilterSchema';
import { UserContentStatusListRelationFilterSchema } from './UserContentStatusListRelationFilterSchema';

export const ContentWhereUniqueInputSchema: z.ZodType<Prisma.ContentWhereUniqueInput> = z.union([
  z.object({
    id: z.string(),
    isbn: z.string(),
  }),
  z.object({
    id: z.string(),
  }),
  z.object({
    isbn: z.string(),
  }),
])
.and(z.object({
  id: z.string().optional(),
  isbn: z.string().optional(),
  AND: z.union([ z.lazy(() => ContentWhereInputSchema), z.lazy(() => ContentWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ContentWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ContentWhereInputSchema), z.lazy(() => ContentWhereInputSchema).array() ]).optional(),
  title: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  description: z.union([ z.lazy(() => StringNullableFilterSchema), z.string() ]).optional().nullable(),
  type: z.union([ z.lazy(() => EnumContentTypeFilterSchema), z.lazy(() => ContentTypeSchema) ]).optional(),
  url: z.union([ z.lazy(() => StringNullableFilterSchema), z.string() ]).optional().nullable(),
  coverImage: z.union([ z.lazy(() => StringNullableFilterSchema), z.string() ]).optional().nullable(),
  readingTime: z.union([ z.lazy(() => IntNullableFilterSchema), z.number() ]).optional().nullable(),
  pages: z.union([ z.lazy(() => IntNullableFilterSchema), z.number() ]).optional().nullable(),
  publishedDate: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
  authorId: z.union([ z.lazy(() => StringNullableFilterSchema), z.string() ]).optional().nullable(),
  domainId: z.union([ z.lazy(() => StringNullableFilterSchema), z.string() ]).optional().nullable(),
  firstCatalogedBy: z.union([ z.lazy(() => StringNullableFilterSchema), z.string() ]).optional().nullable(),
  parentId: z.union([ z.lazy(() => StringNullableFilterSchema), z.string() ]).optional().nullable(),
  order: z.union([ z.lazy(() => IntNullableFilterSchema), z.number() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  deletedAt: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
  author: z.union([ z.lazy(() => AuthorNullableScalarRelationFilterSchema), z.lazy(() => AuthorWhereInputSchema) ]).optional().nullable(),
  domain: z.union([ z.lazy(() => DomainNullableScalarRelationFilterSchema), z.lazy(() => DomainWhereInputSchema) ]).optional().nullable(),
  firstCatalogUser: z.union([ z.lazy(() => UserNullableScalarRelationFilterSchema), z.lazy(() => UserWhereInputSchema) ]).optional().nullable(),
  parent: z.union([ z.lazy(() => ContentNullableScalarRelationFilterSchema), z.lazy(() => ContentWhereInputSchema) ]).optional().nullable(),
  children: z.lazy(() => ContentListRelationFilterSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemListRelationFilterSchema).optional(),
  listItems: z.lazy(() => ListItemListRelationFilterSchema).optional(),
  posts: z.lazy(() => PostListRelationFilterSchema).optional(),
  queueItems: z.lazy(() => QueueItemListRelationFilterSchema).optional(),
  userStatuses: z.lazy(() => UserContentStatusListRelationFilterSchema).optional(),
}).strict());

export default ContentWhereUniqueInputSchema;
