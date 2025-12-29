import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const FollowFollowerIdFollowingIdCompoundUniqueInputSchema: z.ZodType<Prisma.FollowFollowerIdFollowingIdCompoundUniqueInput> = z.object({
  followerId: z.string(),
  followingId: z.string(),
}).strict();

export default FollowFollowerIdFollowingIdCompoundUniqueInputSchema;
