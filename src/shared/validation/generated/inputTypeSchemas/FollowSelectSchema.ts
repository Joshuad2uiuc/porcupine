import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserArgsSchema } from "../outputTypeSchemas/UserArgsSchema"

export const FollowSelectSchema: z.ZodType<Prisma.FollowSelect> = z.object({
  id: z.boolean().optional(),
  followerId: z.boolean().optional(),
  followingId: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  follower: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
  following: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict()

export default FollowSelectSchema;
