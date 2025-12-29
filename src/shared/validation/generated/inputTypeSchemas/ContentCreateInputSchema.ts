import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentTypeSchema } from './ContentTypeSchema';
import { AuthorCreateNestedOneWithoutContentsInputSchema } from './AuthorCreateNestedOneWithoutContentsInputSchema';
import { DomainCreateNestedOneWithoutContentsInputSchema } from './DomainCreateNestedOneWithoutContentsInputSchema';
import { UserCreateNestedOneWithoutFirstCatalogedContentInputSchema } from './UserCreateNestedOneWithoutFirstCatalogedContentInputSchema';
import { ContentCreateNestedOneWithoutChildrenInputSchema } from './ContentCreateNestedOneWithoutChildrenInputSchema';
import { ContentCreateNestedManyWithoutParentInputSchema } from './ContentCreateNestedManyWithoutParentInputSchema';
import { LibraryItemCreateNestedManyWithoutContentInputSchema } from './LibraryItemCreateNestedManyWithoutContentInputSchema';
import { ListItemCreateNestedManyWithoutContentInputSchema } from './ListItemCreateNestedManyWithoutContentInputSchema';
import { PostCreateNestedManyWithoutContentInputSchema } from './PostCreateNestedManyWithoutContentInputSchema';
import { QueueItemCreateNestedManyWithoutContentInputSchema } from './QueueItemCreateNestedManyWithoutContentInputSchema';
import { UserContentStatusCreateNestedManyWithoutContentInputSchema } from './UserContentStatusCreateNestedManyWithoutContentInputSchema';

export const ContentCreateInputSchema: z.ZodType<Prisma.ContentCreateInput> = z.object({
  id: z.string().optional(),
  title: z.string(),
  description: z.string().optional().nullable(),
  type: z.lazy(() => ContentTypeSchema),
  url: z.string().optional().nullable(),
  isbn: z.string().optional().nullable(),
  coverImage: z.string().optional().nullable(),
  readingTime: z.number().optional().nullable(),
  pages: z.number().optional().nullable(),
  publishedDate: z.coerce.date().optional().nullable(),
  order: z.number().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  author: z.lazy(() => AuthorCreateNestedOneWithoutContentsInputSchema).optional(),
  domain: z.lazy(() => DomainCreateNestedOneWithoutContentsInputSchema).optional(),
  firstCatalogUser: z.lazy(() => UserCreateNestedOneWithoutFirstCatalogedContentInputSchema).optional(),
  parent: z.lazy(() => ContentCreateNestedOneWithoutChildrenInputSchema).optional(),
  children: z.lazy(() => ContentCreateNestedManyWithoutParentInputSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemCreateNestedManyWithoutContentInputSchema).optional(),
  listItems: z.lazy(() => ListItemCreateNestedManyWithoutContentInputSchema).optional(),
  posts: z.lazy(() => PostCreateNestedManyWithoutContentInputSchema).optional(),
  queueItems: z.lazy(() => QueueItemCreateNestedManyWithoutContentInputSchema).optional(),
  userStatuses: z.lazy(() => UserContentStatusCreateNestedManyWithoutContentInputSchema).optional(),
}).strict();

export default ContentCreateInputSchema;
