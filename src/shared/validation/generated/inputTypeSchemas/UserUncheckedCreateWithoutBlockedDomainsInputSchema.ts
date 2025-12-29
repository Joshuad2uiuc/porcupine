import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserRoleSchema } from './UserRoleSchema';
import { ContentUncheckedCreateNestedManyWithoutFirstCatalogUserInputSchema } from './ContentUncheckedCreateNestedManyWithoutFirstCatalogUserInputSchema';
import { FollowUncheckedCreateNestedManyWithoutFollowerInputSchema } from './FollowUncheckedCreateNestedManyWithoutFollowerInputSchema';
import { FollowUncheckedCreateNestedManyWithoutFollowingInputSchema } from './FollowUncheckedCreateNestedManyWithoutFollowingInputSchema';
import { LibraryItemUncheckedCreateNestedManyWithoutUserInputSchema } from './LibraryItemUncheckedCreateNestedManyWithoutUserInputSchema';
import { ListUncheckedCreateNestedManyWithoutUserInputSchema } from './ListUncheckedCreateNestedManyWithoutUserInputSchema';
import { PasswordResetTokenUncheckedCreateNestedManyWithoutUserInputSchema } from './PasswordResetTokenUncheckedCreateNestedManyWithoutUserInputSchema';
import { PostUncheckedCreateNestedManyWithoutUserInputSchema } from './PostUncheckedCreateNestedManyWithoutUserInputSchema';
import { QueueUncheckedCreateNestedManyWithoutUserInputSchema } from './QueueUncheckedCreateNestedManyWithoutUserInputSchema';
import { SessionUncheckedCreateNestedManyWithoutUserInputSchema } from './SessionUncheckedCreateNestedManyWithoutUserInputSchema';
import { UserContentStatusUncheckedCreateNestedManyWithoutUserInputSchema } from './UserContentStatusUncheckedCreateNestedManyWithoutUserInputSchema';

export const UserUncheckedCreateWithoutBlockedDomainsInputSchema: z.ZodType<Prisma.UserUncheckedCreateWithoutBlockedDomainsInput> = z.object({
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
  firstCatalogedContent: z.lazy(() => ContentUncheckedCreateNestedManyWithoutFirstCatalogUserInputSchema).optional(),
  following: z.lazy(() => FollowUncheckedCreateNestedManyWithoutFollowerInputSchema).optional(),
  followers: z.lazy(() => FollowUncheckedCreateNestedManyWithoutFollowingInputSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  lists: z.lazy(() => ListUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  passwordResetTokens: z.lazy(() => PasswordResetTokenUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  posts: z.lazy(() => PostUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  queues: z.lazy(() => QueueUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  sessions: z.lazy(() => SessionUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  contentStatuses: z.lazy(() => UserContentStatusUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
}).strict();

export default UserUncheckedCreateWithoutBlockedDomainsInputSchema;
