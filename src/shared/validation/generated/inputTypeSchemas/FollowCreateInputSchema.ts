import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateNestedOneWithoutFollowingInputSchema } from './UserCreateNestedOneWithoutFollowingInputSchema';
import { UserCreateNestedOneWithoutFollowersInputSchema } from './UserCreateNestedOneWithoutFollowersInputSchema';

export const FollowCreateInputSchema: z.ZodType<Prisma.FollowCreateInput> = z.object({
  createdAt: z.coerce.date().optional(),
  follower: z.lazy(() => UserCreateNestedOneWithoutFollowingInputSchema),
  following: z.lazy(() => UserCreateNestedOneWithoutFollowersInputSchema),
}).strict();

export default FollowCreateInputSchema;
