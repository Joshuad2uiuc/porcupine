import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { SortOrderInputSchema } from './SortOrderInputSchema';
import { AuthorOrderByWithRelationInputSchema } from './AuthorOrderByWithRelationInputSchema';
import { DomainOrderByWithRelationInputSchema } from './DomainOrderByWithRelationInputSchema';
import { UserOrderByWithRelationInputSchema } from './UserOrderByWithRelationInputSchema';
import { ContentOrderByRelationAggregateInputSchema } from './ContentOrderByRelationAggregateInputSchema';
import { LibraryItemOrderByRelationAggregateInputSchema } from './LibraryItemOrderByRelationAggregateInputSchema';
import { ListItemOrderByRelationAggregateInputSchema } from './ListItemOrderByRelationAggregateInputSchema';
import { PostOrderByRelationAggregateInputSchema } from './PostOrderByRelationAggregateInputSchema';
import { QueueItemOrderByRelationAggregateInputSchema } from './QueueItemOrderByRelationAggregateInputSchema';
import { UserContentStatusOrderByRelationAggregateInputSchema } from './UserContentStatusOrderByRelationAggregateInputSchema';

export const ContentOrderByWithRelationInputSchema: z.ZodType<Prisma.ContentOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  description: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  url: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  isbn: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  coverImage: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  readingTime: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  pages: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  publishedDate: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  authorId: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  domainId: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  firstCatalogedBy: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  parentId: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  order: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  deletedAt: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  author: z.lazy(() => AuthorOrderByWithRelationInputSchema).optional(),
  domain: z.lazy(() => DomainOrderByWithRelationInputSchema).optional(),
  firstCatalogUser: z.lazy(() => UserOrderByWithRelationInputSchema).optional(),
  parent: z.lazy(() => ContentOrderByWithRelationInputSchema).optional(),
  children: z.lazy(() => ContentOrderByRelationAggregateInputSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemOrderByRelationAggregateInputSchema).optional(),
  listItems: z.lazy(() => ListItemOrderByRelationAggregateInputSchema).optional(),
  posts: z.lazy(() => PostOrderByRelationAggregateInputSchema).optional(),
  queueItems: z.lazy(() => QueueItemOrderByRelationAggregateInputSchema).optional(),
  userStatuses: z.lazy(() => UserContentStatusOrderByRelationAggregateInputSchema).optional(),
}).strict();

export default ContentOrderByWithRelationInputSchema;
