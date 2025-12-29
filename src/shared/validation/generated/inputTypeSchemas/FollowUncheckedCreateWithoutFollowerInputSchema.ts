import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const FollowUncheckedCreateWithoutFollowerInputSchema: z.ZodType<Prisma.FollowUncheckedCreateWithoutFollowerInput> = z.object({
  id: z.number().optional(),
  followingId: z.string(),
  createdAt: z.coerce.date().optional(),
}).strict();

export default FollowUncheckedCreateWithoutFollowerInputSchema;
