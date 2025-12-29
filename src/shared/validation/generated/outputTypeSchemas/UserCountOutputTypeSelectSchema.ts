import { z } from 'zod';
import type { Prisma } from '@prisma/client';

export const UserCountOutputTypeSelectSchema: z.ZodType<Prisma.UserCountOutputTypeSelect> = z.object({
  firstCatalogedContent: z.boolean().optional(),
  blockedDomains: z.boolean().optional(),
  following: z.boolean().optional(),
  followers: z.boolean().optional(),
  libraryItems: z.boolean().optional(),
  lists: z.boolean().optional(),
  passwordResetTokens: z.boolean().optional(),
  posts: z.boolean().optional(),
  queues: z.boolean().optional(),
  sessions: z.boolean().optional(),
  contentStatuses: z.boolean().optional(),
}).strict();

export default UserCountOutputTypeSelectSchema;
