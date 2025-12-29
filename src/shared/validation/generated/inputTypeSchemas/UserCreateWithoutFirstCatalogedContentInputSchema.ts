import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserRoleSchema } from './UserRoleSchema';
import { DomainCreateNestedManyWithoutBlockerInputSchema } from './DomainCreateNestedManyWithoutBlockerInputSchema';
import { FollowCreateNestedManyWithoutFollowerInputSchema } from './FollowCreateNestedManyWithoutFollowerInputSchema';
import { FollowCreateNestedManyWithoutFollowingInputSchema } from './FollowCreateNestedManyWithoutFollowingInputSchema';
import { LibraryItemCreateNestedManyWithoutUserInputSchema } from './LibraryItemCreateNestedManyWithoutUserInputSchema';
import { ListCreateNestedManyWithoutUserInputSchema } from './ListCreateNestedManyWithoutUserInputSchema';
import { PasswordResetTokenCreateNestedManyWithoutUserInputSchema } from './PasswordResetTokenCreateNestedManyWithoutUserInputSchema';
import { PostCreateNestedManyWithoutUserInputSchema } from './PostCreateNestedManyWithoutUserInputSchema';
import { QueueCreateNestedManyWithoutUserInputSchema } from './QueueCreateNestedManyWithoutUserInputSchema';
import { SessionCreateNestedManyWithoutUserInputSchema } from './SessionCreateNestedManyWithoutUserInputSchema';
import { UserContentStatusCreateNestedManyWithoutUserInputSchema } from './UserContentStatusCreateNestedManyWithoutUserInputSchema';

export const UserCreateWithoutFirstCatalogedContentInputSchema: z.ZodType<Prisma.UserCreateWithoutFirstCatalogedContentInput> = z.object({
  id: z.string().optional(),
  email: z.string(),
  name: z.string(),
  handle: z.string(),
  passwordHash: z.string(),
  role: z.lazy(() => UserRoleSchema).optional(),
  createdAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  failedLoginAttempts: z.number().optional(),
  lastFailedLoginAt: z.coerce.date().optional().nullable(),
  lockedUntil: z.coerce.date().optional().nullable(),
  blockedDomains: z.lazy(() => DomainCreateNestedManyWithoutBlockerInputSchema).optional(),
  following: z.lazy(() => FollowCreateNestedManyWithoutFollowerInputSchema).optional(),
  followers: z.lazy(() => FollowCreateNestedManyWithoutFollowingInputSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemCreateNestedManyWithoutUserInputSchema).optional(),
  lists: z.lazy(() => ListCreateNestedManyWithoutUserInputSchema).optional(),
  passwordResetTokens: z.lazy(() => PasswordResetTokenCreateNestedManyWithoutUserInputSchema).optional(),
  posts: z.lazy(() => PostCreateNestedManyWithoutUserInputSchema).optional(),
  queues: z.lazy(() => QueueCreateNestedManyWithoutUserInputSchema).optional(),
  sessions: z.lazy(() => SessionCreateNestedManyWithoutUserInputSchema).optional(),
  contentStatuses: z.lazy(() => UserContentStatusCreateNestedManyWithoutUserInputSchema).optional(),
}).strict();

export default UserCreateWithoutFirstCatalogedContentInputSchema;
