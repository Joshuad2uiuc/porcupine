import type { Prisma } from '@prisma/client';

import { z } from 'zod';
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

export const UserWhereInputSchema: z.ZodType<Prisma.UserWhereInput> = z.object({
  AND: z.union([ z.lazy(() => UserWhereInputSchema), z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserWhereInputSchema), z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  email: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  handle: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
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
}).strict();

export default UserWhereInputSchema;
