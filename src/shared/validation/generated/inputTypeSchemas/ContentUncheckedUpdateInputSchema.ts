import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { NullableStringFieldUpdateOperationsInputSchema } from './NullableStringFieldUpdateOperationsInputSchema';
import { ContentTypeSchema } from './ContentTypeSchema';
import { EnumContentTypeFieldUpdateOperationsInputSchema } from './EnumContentTypeFieldUpdateOperationsInputSchema';
import { NullableIntFieldUpdateOperationsInputSchema } from './NullableIntFieldUpdateOperationsInputSchema';
import { NullableDateTimeFieldUpdateOperationsInputSchema } from './NullableDateTimeFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { ContentUncheckedUpdateManyWithoutParentNestedInputSchema } from './ContentUncheckedUpdateManyWithoutParentNestedInputSchema';
import { LibraryItemUncheckedUpdateManyWithoutContentNestedInputSchema } from './LibraryItemUncheckedUpdateManyWithoutContentNestedInputSchema';
import { ListItemUncheckedUpdateManyWithoutContentNestedInputSchema } from './ListItemUncheckedUpdateManyWithoutContentNestedInputSchema';
import { PostUncheckedUpdateManyWithoutContentNestedInputSchema } from './PostUncheckedUpdateManyWithoutContentNestedInputSchema';
import { QueueItemUncheckedUpdateManyWithoutContentNestedInputSchema } from './QueueItemUncheckedUpdateManyWithoutContentNestedInputSchema';
import { UserContentStatusUncheckedUpdateManyWithoutContentNestedInputSchema } from './UserContentStatusUncheckedUpdateManyWithoutContentNestedInputSchema';

export const ContentUncheckedUpdateInputSchema: z.ZodType<Prisma.ContentUncheckedUpdateInput> = z.object({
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
  authorId: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  domainId: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  firstCatalogedBy: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  parentId: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  order: z.union([ z.number(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  deletedAt: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  children: z.lazy(() => ContentUncheckedUpdateManyWithoutParentNestedInputSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemUncheckedUpdateManyWithoutContentNestedInputSchema).optional(),
  listItems: z.lazy(() => ListItemUncheckedUpdateManyWithoutContentNestedInputSchema).optional(),
  posts: z.lazy(() => PostUncheckedUpdateManyWithoutContentNestedInputSchema).optional(),
  queueItems: z.lazy(() => QueueItemUncheckedUpdateManyWithoutContentNestedInputSchema).optional(),
  userStatuses: z.lazy(() => UserContentStatusUncheckedUpdateManyWithoutContentNestedInputSchema).optional(),
}).strict();

export default ContentUncheckedUpdateInputSchema;
