import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateNestedOneWithoutFollowingInputSchema } from './UserCreateNestedOneWithoutFollowingInputSchema';

export const FollowCreateWithoutFollowingInputSchema: z.ZodType<Prisma.FollowCreateWithoutFollowingInput> = z.object({
  createdAt: z.coerce.date().optional(),
  follower: z.lazy(() => UserCreateNestedOneWithoutFollowingInputSchema),
}).strict();

export default FollowCreateWithoutFollowingInputSchema;
