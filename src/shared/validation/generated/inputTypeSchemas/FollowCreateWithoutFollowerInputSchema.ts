import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateNestedOneWithoutFollowersInputSchema } from './UserCreateNestedOneWithoutFollowersInputSchema';

export const FollowCreateWithoutFollowerInputSchema: z.ZodType<Prisma.FollowCreateWithoutFollowerInput> = z.object({
  createdAt: z.coerce.date().optional(),
  following: z.lazy(() => UserCreateNestedOneWithoutFollowersInputSchema),
}).strict();

export default FollowCreateWithoutFollowerInputSchema;
