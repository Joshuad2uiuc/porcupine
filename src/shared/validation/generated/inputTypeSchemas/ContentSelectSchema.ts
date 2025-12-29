import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorArgsSchema } from "../outputTypeSchemas/AuthorArgsSchema"
import { DomainArgsSchema } from "../outputTypeSchemas/DomainArgsSchema"
import { UserArgsSchema } from "../outputTypeSchemas/UserArgsSchema"
import { ContentArgsSchema } from "../outputTypeSchemas/ContentArgsSchema"
import { ContentFindManyArgsSchema } from "../outputTypeSchemas/ContentFindManyArgsSchema"
import { LibraryItemFindManyArgsSchema } from "../outputTypeSchemas/LibraryItemFindManyArgsSchema"
import { ListItemFindManyArgsSchema } from "../outputTypeSchemas/ListItemFindManyArgsSchema"
import { PostFindManyArgsSchema } from "../outputTypeSchemas/PostFindManyArgsSchema"
import { QueueItemFindManyArgsSchema } from "../outputTypeSchemas/QueueItemFindManyArgsSchema"
import { UserContentStatusFindManyArgsSchema } from "../outputTypeSchemas/UserContentStatusFindManyArgsSchema"
import { ContentCountOutputTypeArgsSchema } from "../outputTypeSchemas/ContentCountOutputTypeArgsSchema"

export const ContentSelectSchema: z.ZodType<Prisma.ContentSelect> = z.object({
  id: z.boolean().optional(),
  title: z.boolean().optional(),
  description: z.boolean().optional(),
  type: z.boolean().optional(),
  url: z.boolean().optional(),
  isbn: z.boolean().optional(),
  coverImage: z.boolean().optional(),
  readingTime: z.boolean().optional(),
  pages: z.boolean().optional(),
  publishedDate: z.boolean().optional(),
  authorId: z.boolean().optional(),
  domainId: z.boolean().optional(),
  firstCatalogedBy: z.boolean().optional(),
  parentId: z.boolean().optional(),
  order: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  updatedAt: z.boolean().optional(),
  deletedAt: z.boolean().optional(),
  author: z.union([z.boolean(),z.lazy(() => AuthorArgsSchema)]).optional(),
  domain: z.union([z.boolean(),z.lazy(() => DomainArgsSchema)]).optional(),
  firstCatalogUser: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
  parent: z.union([z.boolean(),z.lazy(() => ContentArgsSchema)]).optional(),
  children: z.union([z.boolean(),z.lazy(() => ContentFindManyArgsSchema)]).optional(),
  libraryItems: z.union([z.boolean(),z.lazy(() => LibraryItemFindManyArgsSchema)]).optional(),
  listItems: z.union([z.boolean(),z.lazy(() => ListItemFindManyArgsSchema)]).optional(),
  posts: z.union([z.boolean(),z.lazy(() => PostFindManyArgsSchema)]).optional(),
  queueItems: z.union([z.boolean(),z.lazy(() => QueueItemFindManyArgsSchema)]).optional(),
  userStatuses: z.union([z.boolean(),z.lazy(() => UserContentStatusFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => ContentCountOutputTypeArgsSchema)]).optional(),
}).strict()

export default ContentSelectSchema;
