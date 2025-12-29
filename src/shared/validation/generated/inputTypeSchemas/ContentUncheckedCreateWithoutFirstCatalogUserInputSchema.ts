import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentTypeSchema } from './ContentTypeSchema';
import { ContentUncheckedCreateNestedManyWithoutParentInputSchema } from './ContentUncheckedCreateNestedManyWithoutParentInputSchema';
import { LibraryItemUncheckedCreateNestedManyWithoutContentInputSchema } from './LibraryItemUncheckedCreateNestedManyWithoutContentInputSchema';
import { ListItemUncheckedCreateNestedManyWithoutContentInputSchema } from './ListItemUncheckedCreateNestedManyWithoutContentInputSchema';
import { PostUncheckedCreateNestedManyWithoutContentInputSchema } from './PostUncheckedCreateNestedManyWithoutContentInputSchema';
import { QueueItemUncheckedCreateNestedManyWithoutContentInputSchema } from './QueueItemUncheckedCreateNestedManyWithoutContentInputSchema';
import { UserContentStatusUncheckedCreateNestedManyWithoutContentInputSchema } from './UserContentStatusUncheckedCreateNestedManyWithoutContentInputSchema';

export const ContentUncheckedCreateWithoutFirstCatalogUserInputSchema: z.ZodType<Prisma.ContentUncheckedCreateWithoutFirstCatalogUserInput> = z.object({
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
  authorId: z.string().optional().nullable(),
  domainId: z.string().optional().nullable(),
  parentId: z.string().optional().nullable(),
  order: z.number().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  children: z.lazy(() => ContentUncheckedCreateNestedManyWithoutParentInputSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemUncheckedCreateNestedManyWithoutContentInputSchema).optional(),
  listItems: z.lazy(() => ListItemUncheckedCreateNestedManyWithoutContentInputSchema).optional(),
  posts: z.lazy(() => PostUncheckedCreateNestedManyWithoutContentInputSchema).optional(),
  queueItems: z.lazy(() => QueueItemUncheckedCreateNestedManyWithoutContentInputSchema).optional(),
  userStatuses: z.lazy(() => UserContentStatusUncheckedCreateNestedManyWithoutContentInputSchema).optional(),
}).strict();

export default ContentUncheckedCreateWithoutFirstCatalogUserInputSchema;
