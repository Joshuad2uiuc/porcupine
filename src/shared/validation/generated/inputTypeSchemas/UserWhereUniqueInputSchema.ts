import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { EnumUserRoleFilterSchema } from './EnumUserRoleFilterSchema';
import { UserRoleSchema } from './UserRoleSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { DateTimeNullableFilterSchema } from './DateTimeNullableFilterSchema';
import { IntFilterSchema } from './IntFilterSchema';
import { ContentListRelationFilterSchema } from './ContentListRelationFilterSchema';
import { DomainListRelationFilterSchema } from './DomainListRelationFilterSchema';
import { FollowListRelationFilterSchema } from './FollowListRelationFilterSchema';
import { LibraryItemListRelationFilterSchema } from './LibraryItemListRelationFilterSchema';
import { ListListRelationFilterSchema } from './ListListRelationFilterSchema';
import { PasswordResetTokenListRelationFilterSchema } from './PasswordResetTokenListRelationFilterSchema';
import { PostListRelationFilterSchema } from './PostListRelationFilterSchema';
import { QueueListRelationFilterSchema } from './QueueListRelationFilterSchema';
import { SessionListRelationFilterSchema } from './SessionListRelationFilterSchema';
import { UserContentStatusListRelationFilterSchema } from './UserContentStatusListRelationFilterSchema';

export const UserWhereUniqueInputSchema: z.ZodType<Prisma.UserWhereUniqueInput> = z.union([
  z.object({
    id: z.string(),
    email: z.string(),
    handle: z.string(),
  }),
  z.object({
    id: z.string(),
    email: z.string(),
  }),
  z.object({
    id: z.string(),
    handle: z.string(),
  }),
  z.object({
    id: z.string(),
  }),
  z.object({
    email: z.string(),
    handle: z.string(),
  }),
  z.object({
    email: z.string(),
  }),
  z.object({
    handle: z.string(),
  }),
])
.and(z.object({
  id: z.string().optional(),
  email: z.string().optional(),
  handle: z.string().optional(),
  AND: z.union([ z.lazy(() => UserWhereInputSchema), z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserWhereInputSchema), z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  passwordHash: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  role: z.union([ z.lazy(() => EnumUserRoleFilterSchema), z.lazy(() => UserRoleSchema) ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  deletedAt: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
  failedLoginAttempts: z.union([ z.lazy(() => IntFilterSchema), z.number() ]).optional(),
  lastFailedLoginAt: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
  lockedUntil: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
  firstCatalogedContent: z.lazy(() => ContentListRelationFilterSchema).optional(),
  blockedDomains: z.lazy(() => DomainListRelationFilterSchema).optional(),
  following: z.lazy(() => FollowListRelationFilterSchema).optional(),
  followers: z.lazy(() => FollowListRelationFilterSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemListRelationFilterSchema).optional(),
  lists: z.lazy(() => ListListRelationFilterSchema).optional(),
  passwordResetTokens: z.lazy(() => PasswordResetTokenListRelationFilterSchema).optional(),
  posts: z.lazy(() => PostListRelationFilterSchema).optional(),
  queues: z.lazy(() => QueueListRelationFilterSchema).optional(),
  sessions: z.lazy(() => SessionListRelationFilterSchema).optional(),
  contentStatuses: z.lazy(() => UserContentStatusListRelationFilterSchema).optional(),
}).strict());

export default UserWhereUniqueInputSchema;
