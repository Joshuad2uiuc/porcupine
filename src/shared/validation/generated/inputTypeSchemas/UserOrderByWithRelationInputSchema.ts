import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { SortOrderInputSchema } from './SortOrderInputSchema';
import { ContentOrderByRelationAggregateInputSchema } from './ContentOrderByRelationAggregateInputSchema';
import { DomainOrderByRelationAggregateInputSchema } from './DomainOrderByRelationAggregateInputSchema';
import { FollowOrderByRelationAggregateInputSchema } from './FollowOrderByRelationAggregateInputSchema';
import { LibraryItemOrderByRelationAggregateInputSchema } from './LibraryItemOrderByRelationAggregateInputSchema';
import { ListOrderByRelationAggregateInputSchema } from './ListOrderByRelationAggregateInputSchema';
import { PasswordResetTokenOrderByRelationAggregateInputSchema } from './PasswordResetTokenOrderByRelationAggregateInputSchema';
import { PostOrderByRelationAggregateInputSchema } from './PostOrderByRelationAggregateInputSchema';
import { QueueOrderByRelationAggregateInputSchema } from './QueueOrderByRelationAggregateInputSchema';
import { SessionOrderByRelationAggregateInputSchema } from './SessionOrderByRelationAggregateInputSchema';
import { UserContentStatusOrderByRelationAggregateInputSchema } from './UserContentStatusOrderByRelationAggregateInputSchema';

export const UserOrderByWithRelationInputSchema: z.ZodType<Prisma.UserOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  email: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  handle: z.lazy(() => SortOrderSchema).optional(),
  passwordHash: z.lazy(() => SortOrderSchema).optional(),
  role: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  deletedAt: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  failedLoginAttempts: z.lazy(() => SortOrderSchema).optional(),
  lastFailedLoginAt: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  lockedUntil: z.union([ z.lazy(() => SortOrderSchema), z.lazy(() => SortOrderInputSchema) ]).optional(),
  firstCatalogedContent: z.lazy(() => ContentOrderByRelationAggregateInputSchema).optional(),
  blockedDomains: z.lazy(() => DomainOrderByRelationAggregateInputSchema).optional(),
  following: z.lazy(() => FollowOrderByRelationAggregateInputSchema).optional(),
  followers: z.lazy(() => FollowOrderByRelationAggregateInputSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemOrderByRelationAggregateInputSchema).optional(),
  lists: z.lazy(() => ListOrderByRelationAggregateInputSchema).optional(),
  passwordResetTokens: z.lazy(() => PasswordResetTokenOrderByRelationAggregateInputSchema).optional(),
  posts: z.lazy(() => PostOrderByRelationAggregateInputSchema).optional(),
  queues: z.lazy(() => QueueOrderByRelationAggregateInputSchema).optional(),
  sessions: z.lazy(() => SessionOrderByRelationAggregateInputSchema).optional(),
  contentStatuses: z.lazy(() => UserContentStatusOrderByRelationAggregateInputSchema).optional(),
}).strict();

export default UserOrderByWithRelationInputSchema;
