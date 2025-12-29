import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const FollowCreateManyInputSchema: z.ZodType<Prisma.FollowCreateManyInput> = z.object({
  id: z.number().optional(),
  followerId: z.string(),
  followingId: z.string(),
  createdAt: z.coerce.date().optional(),
}).strict();

export default FollowCreateManyInputSchema;
