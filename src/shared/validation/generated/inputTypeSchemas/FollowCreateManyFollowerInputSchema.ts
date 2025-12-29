import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const FollowCreateManyFollowerInputSchema: z.ZodType<Prisma.FollowCreateManyFollowerInput> = z.object({
  id: z.number().optional(),
  followingId: z.string(),
  createdAt: z.coerce.date().optional(),
}).strict();

export default FollowCreateManyFollowerInputSchema;
