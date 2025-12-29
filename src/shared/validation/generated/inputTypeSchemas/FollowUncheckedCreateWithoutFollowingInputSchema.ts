import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const FollowUncheckedCreateWithoutFollowingInputSchema: z.ZodType<Prisma.FollowUncheckedCreateWithoutFollowingInput> = z.object({
  id: z.number().optional(),
  followerId: z.string(),
  createdAt: z.coerce.date().optional(),
}).strict();

export default FollowUncheckedCreateWithoutFollowingInputSchema;
