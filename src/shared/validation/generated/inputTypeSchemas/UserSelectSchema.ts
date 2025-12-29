import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentFindManyArgsSchema } from "../outputTypeSchemas/ContentFindManyArgsSchema"
import { DomainFindManyArgsSchema } from "../outputTypeSchemas/DomainFindManyArgsSchema"
import { FollowFindManyArgsSchema } from "../outputTypeSchemas/FollowFindManyArgsSchema"
import { LibraryItemFindManyArgsSchema } from "../outputTypeSchemas/LibraryItemFindManyArgsSchema"
import { ListFindManyArgsSchema } from "../outputTypeSchemas/ListFindManyArgsSchema"
import { PasswordResetTokenFindManyArgsSchema } from "../outputTypeSchemas/PasswordResetTokenFindManyArgsSchema"
import { PostFindManyArgsSchema } from "../outputTypeSchemas/PostFindManyArgsSchema"
import { QueueFindManyArgsSchema } from "../outputTypeSchemas/QueueFindManyArgsSchema"
import { SessionFindManyArgsSchema } from "../outputTypeSchemas/SessionFindManyArgsSchema"
import { UserContentStatusFindManyArgsSchema } from "../outputTypeSchemas/UserContentStatusFindManyArgsSchema"
import { UserCountOutputTypeArgsSchema } from "../outputTypeSchemas/UserCountOutputTypeArgsSchema"

export const UserSelectSchema: z.ZodType<Prisma.UserSelect> = z.object({
  id: z.boolean().optional(),
  email: z.boolean().optional(),
  name: z.boolean().optional(),
  handle: z.boolean().optional(),
  passwordHash: z.boolean().optional(),
  role: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  deletedAt: z.boolean().optional(),
  failedLoginAttempts: z.boolean().optional(),
  lastFailedLoginAt: z.boolean().optional(),
  lockedUntil: z.boolean().optional(),
  firstCatalogedContent: z.union([z.boolean(),z.lazy(() => ContentFindManyArgsSchema)]).optional(),
  blockedDomains: z.union([z.boolean(),z.lazy(() => DomainFindManyArgsSchema)]).optional(),
  following: z.union([z.boolean(),z.lazy(() => FollowFindManyArgsSchema)]).optional(),
  followers: z.union([z.boolean(),z.lazy(() => FollowFindManyArgsSchema)]).optional(),
  libraryItems: z.union([z.boolean(),z.lazy(() => LibraryItemFindManyArgsSchema)]).optional(),
  lists: z.union([z.boolean(),z.lazy(() => ListFindManyArgsSchema)]).optional(),
  passwordResetTokens: z.union([z.boolean(),z.lazy(() => PasswordResetTokenFindManyArgsSchema)]).optional(),
  posts: z.union([z.boolean(),z.lazy(() => PostFindManyArgsSchema)]).optional(),
  queues: z.union([z.boolean(),z.lazy(() => QueueFindManyArgsSchema)]).optional(),
  sessions: z.union([z.boolean(),z.lazy(() => SessionFindManyArgsSchema)]).optional(),
  contentStatuses: z.union([z.boolean(),z.lazy(() => UserContentStatusFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => UserCountOutputTypeArgsSchema)]).optional(),
}).strict()

export default UserSelectSchema;
