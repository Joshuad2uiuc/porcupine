import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserCreateWithoutFollowersInputSchema } from './UserCreateWithoutFollowersInputSchema';
import { UserUncheckedCreateWithoutFollowersInputSchema } from './UserUncheckedCreateWithoutFollowersInputSchema';

export const UserCreateOrConnectWithoutFollowersInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutFollowersInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutFollowersInputSchema), z.lazy(() => UserUncheckedCreateWithoutFollowersInputSchema) ]),
}).strict();

export default UserCreateOrConnectWithoutFollowersInputSchema;
