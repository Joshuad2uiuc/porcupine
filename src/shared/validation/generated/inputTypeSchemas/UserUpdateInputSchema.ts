import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { UserRoleSchema } from './UserRoleSchema';
import { EnumUserRoleFieldUpdateOperationsInputSchema } from './EnumUserRoleFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { NullableDateTimeFieldUpdateOperationsInputSchema } from './NullableDateTimeFieldUpdateOperationsInputSchema';
import { IntFieldUpdateOperationsInputSchema } from './IntFieldUpdateOperationsInputSchema';
import { ContentUpdateManyWithoutFirstCatalogUserNestedInputSchema } from './ContentUpdateManyWithoutFirstCatalogUserNestedInputSchema';
import { DomainUpdateManyWithoutBlockerNestedInputSchema } from './DomainUpdateManyWithoutBlockerNestedInputSchema';
import { FollowUpdateManyWithoutFollowerNestedInputSchema } from './FollowUpdateManyWithoutFollowerNestedInputSchema';
import { FollowUpdateManyWithoutFollowingNestedInputSchema } from './FollowUpdateManyWithoutFollowingNestedInputSchema';
import { LibraryItemUpdateManyWithoutUserNestedInputSchema } from './LibraryItemUpdateManyWithoutUserNestedInputSchema';
import { ListUpdateManyWithoutUserNestedInputSchema } from './ListUpdateManyWithoutUserNestedInputSchema';
import { PasswordResetTokenUpdateManyWithoutUserNestedInputSchema } from './PasswordResetTokenUpdateManyWithoutUserNestedInputSchema';
import { PostUpdateManyWithoutUserNestedInputSchema } from './PostUpdateManyWithoutUserNestedInputSchema';
import { QueueUpdateManyWithoutUserNestedInputSchema } from './QueueUpdateManyWithoutUserNestedInputSchema';
import { SessionUpdateManyWithoutUserNestedInputSchema } from './SessionUpdateManyWithoutUserNestedInputSchema';
import { UserContentStatusUpdateManyWithoutUserNestedInputSchema } from './UserContentStatusUpdateManyWithoutUserNestedInputSchema';

export const UserUpdateInputSchema: z.ZodType<Prisma.UserUpdateInput> = z.object({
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
  firstCatalogedContent: z.lazy(() => ContentUpdateManyWithoutFirstCatalogUserNestedInputSchema).optional(),
  blockedDomains: z.lazy(() => DomainUpdateManyWithoutBlockerNestedInputSchema).optional(),
  following: z.lazy(() => FollowUpdateManyWithoutFollowerNestedInputSchema).optional(),
  followers: z.lazy(() => FollowUpdateManyWithoutFollowingNestedInputSchema).optional(),
  libraryItems: z.lazy(() => LibraryItemUpdateManyWithoutUserNestedInputSchema).optional(),
  lists: z.lazy(() => ListUpdateManyWithoutUserNestedInputSchema).optional(),
  passwordResetTokens: z.lazy(() => PasswordResetTokenUpdateManyWithoutUserNestedInputSchema).optional(),
  posts: z.lazy(() => PostUpdateManyWithoutUserNestedInputSchema).optional(),
  queues: z.lazy(() => QueueUpdateManyWithoutUserNestedInputSchema).optional(),
  sessions: z.lazy(() => SessionUpdateManyWithoutUserNestedInputSchema).optional(),
  contentStatuses: z.lazy(() => UserContentStatusUpdateManyWithoutUserNestedInputSchema).optional(),
}).strict();

export default UserUpdateInputSchema;
