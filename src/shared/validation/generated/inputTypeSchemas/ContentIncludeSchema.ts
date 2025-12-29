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

export const ContentIncludeSchema: z.ZodType<Prisma.ContentInclude> = z.object({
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
}).strict();

export default ContentIncludeSchema;
