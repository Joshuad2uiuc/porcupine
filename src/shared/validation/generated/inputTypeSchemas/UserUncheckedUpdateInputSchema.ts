import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { UserRoleSchema } from './UserRoleSchema';
import { EnumUserRoleFieldUpdateOperationsInputSchema } from './EnumUserRoleFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { NullableDateTimeFieldUpdateOperationsInputSchema } from './NullableDateTimeFieldUpdateOperationsInputSchema';
import { IntFieldUpdateOperationsInputSchema } from './IntFieldUpdateOperationsInputSchema';
import { ContentUncheckedUpdateManyWithoutFirstCatalogUserNestedInputSchema } from './ContentUncheckedUpdateManyWithoutFirstCatalogUserNestedInputSchema';
import { DomainUncheckedUpdateManyWithoutBlockerNestedInputSchema } from './DomainUncheckedUpdateManyWithoutBlockerNestedInputSchema';
import { FollowUncheckedUpdateManyWithoutFollowerNestedInputSchema } from './FollowUncheckedUpdateManyWithoutFollowerNestedInputSchema';
import { FollowUncheckedUpdateManyWithoutFollowingNestedInputSchema } from './FollowUncheckedUpdateManyWithoutFollowingNestedInputSchema';
import { LibraryItemUncheckedUpdateManyWithoutUserNestedInputSchema } from './LibraryItemUncheckedUpdateManyWithoutUserNestedInputSchema';
import { ListUncheckedUpdateManyWithoutUserNestedInputSchema } from './ListUncheckedUpdateManyWithoutUserNestedInputSchema';
import { PasswordResetTokenUncheckedUpdateManyWithoutUserNestedInputSchema } from './PasswordResetTokenUncheckedUpdateManyWithoutUserNestedInputSchema';
import { PostUncheckedUpdateManyWithoutUserNestedInputSchema } from './PostUncheckedUpdateManyWithoutUserNestedInputSchema';
import { QueueUncheckedUpdateManyWithoutUserNestedInputSchema } from './QueueUncheckedUpdateManyWithoutUserNestedInputSchema';
import { SessionUncheckedUpdateManyWithoutUserNestedInputSchema } from './SessionUncheckedUpdateManyWithoutUserNestedInputSchema';
import { UserContentStatusUncheckedUpdateManyWithoutUserNestedInputSchema } from './UserContentStatusUncheckedUpdateManyWithoutUserNestedInputSchema';

export const UserUncheckedUpdateInputSchema: z.ZodType<Prisma.UserUncheckedUpdateInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  email: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  handle: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  passwordHash: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  role: z.union([ z.lazy(() => UserRoleSchema), z.lazy(() => EnumUserRoleFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  deletedAt: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  failedLoginAttempts: z.union([ z.number(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  lastFailedLoginAt: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  lockedUntil: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  firstCatalogedContent: z.lazy(() => ContentUncheckedUpdateManyWithoutFirstCatalogUserNestedInputSchema).optional(),
  blockedDomains: z.lazy(() => DomainUncheckedUpdateManyWithoutBlockerNestedInputSchema).optional(),
  following: z.lazy(() => FollowUncheckedUpdateManyWithoutFollowerNestedInputSchema).optional(),
  followers: z.lazy(() => FollowUncheckedUpdateManyWithoutFollowingNestedInputSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  lists: z.lazy(() => ListUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  passwordResetTokens: z.lazy(() => PasswordResetTokenUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  posts: z.lazy(() => PostUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  queues: z.lazy(() => QueueUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  sessions: z.lazy(() => SessionUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  contentStatuses: z.lazy(() => UserContentStatusUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
}).strict();

export default UserUncheckedUpdateInputSchema;
