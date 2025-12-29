import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutFollowersInputSchema } from './UserCreateWithoutFollowersInputSchema';
import { UserUncheckedCreateWithoutFollowersInputSchema } from './UserUncheckedCreateWithoutFollowersInputSchema';
import { UserCreateOrConnectWithoutFollowersInputSchema } from './UserCreateOrConnectWithoutFollowersInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';

export const UserCreateNestedOneWithoutFollowersInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutFollowersInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutFollowersInputSchema), z.lazy(() => UserUncheckedCreateWithoutFollowersInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutFollowersInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
}).strict();

export default UserCreateNestedOneWithoutFollowersInputSchema;
