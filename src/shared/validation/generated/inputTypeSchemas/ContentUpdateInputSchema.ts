import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { NullableStringFieldUpdateOperationsInputSchema } from './NullableStringFieldUpdateOperationsInputSchema';
import { ContentTypeSchema } from './ContentTypeSchema';
import { EnumContentTypeFieldUpdateOperationsInputSchema } from './EnumContentTypeFieldUpdateOperationsInputSchema';
import { NullableIntFieldUpdateOperationsInputSchema } from './NullableIntFieldUpdateOperationsInputSchema';
import { NullableDateTimeFieldUpdateOperationsInputSchema } from './NullableDateTimeFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { AuthorUpdateOneWithoutContentsNestedInputSchema } from './AuthorUpdateOneWithoutContentsNestedInputSchema';
import { DomainUpdateOneWithoutContentsNestedInputSchema } from './DomainUpdateOneWithoutContentsNestedInputSchema';
import { UserUpdateOneWithoutFirstCatalogedContentNestedInputSchema } from './UserUpdateOneWithoutFirstCatalogedContentNestedInputSchema';
import { ContentUpdateOneWithoutChildrenNestedInputSchema } from './ContentUpdateOneWithoutChildrenNestedInputSchema';
import { ContentUpdateManyWithoutParentNestedInputSchema } from './ContentUpdateManyWithoutParentNestedInputSchema';
import { LibraryItemUpdateManyWithoutContentNestedInputSchema } from './LibraryItemUpdateManyWithoutContentNestedInputSchema';
import { ListItemUpdateManyWithoutContentNestedInputSchema } from './ListItemUpdateManyWithoutContentNestedInputSchema';
import { PostUpdateManyWithoutContentNestedInputSchema } from './PostUpdateManyWithoutContentNestedInputSchema';
import { QueueItemUpdateManyWithoutContentNestedInputSchema } from './QueueItemUpdateManyWithoutContentNestedInputSchema';
import { UserContentStatusUpdateManyWithoutContentNestedInputSchema } from './UserContentStatusUpdateManyWithoutContentNestedInputSchema';

export const ContentUpdateInputSchema: z.ZodType<Prisma.ContentUpdateInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  description: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  type: z.union([ z.lazy(() => ContentTypeSchema), z.lazy(() => EnumContentTypeFieldUpdateOperationsInputSchema) ]).optional(),
  url: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  isbn: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  coverImage: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  readingTime: z.union([ z.number(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  pages: z.union([ z.number(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  publishedDate: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  order: z.union([ z.number(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  deletedAt: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  author: z.lazy(() => AuthorUpdateOneWithoutContentsNestedInputSchema).optional(),
  domain: z.lazy(() => DomainUpdateOneWithoutContentsNestedInputSchema).optional(),
  firstCatalogUser: z.lazy(() => UserUpdateOneWithoutFirstCatalogedContentNestedInputSchema).optional(),
  parent: z.lazy(() => ContentUpdateOneWithoutChildrenNestedInputSchema).optional(),
  children: z.lazy(() => ContentUpdateManyWithoutParentNestedInputSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemUpdateManyWithoutContentNestedInputSchema).optional(),
  listItems: z.lazy(() => ListItemUpdateManyWithoutContentNestedInputSchema).optional(),
  posts: z.lazy(() => PostUpdateManyWithoutContentNestedInputSchema).optional(),
  queueItems: z.lazy(() => QueueItemUpdateManyWithoutContentNestedInputSchema).optional(),
  userStatuses: z.lazy(() => UserContentStatusUpdateManyWithoutContentNestedInputSchema).optional(),
}).strict();

export default ContentUpdateInputSchema;
