import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutFollowersInputSchema } from './UserCreateWithoutFollowersInputSchema';
import { UserUncheckedCreateWithoutFollowersInputSchema } from './UserUncheckedCreateWithoutFollowersInputSchema';
import { UserCreateOrConnectWithoutFollowersInputSchema } from './UserCreateOrConnectWithoutFollowersInputSchema';
import { UserUpsertWithoutFollowersInputSchema } from './UserUpsertWithoutFollowersInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserUpdateToOneWithWhereWithoutFollowersInputSchema } from './UserUpdateToOneWithWhereWithoutFollowersInputSchema';
import { UserUpdateWithoutFollowersInputSchema } from './UserUpdateWithoutFollowersInputSchema';
import { UserUncheckedUpdateWithoutFollowersInputSchema } from './UserUncheckedUpdateWithoutFollowersInputSchema';

export const UserUpdateOneRequiredWithoutFollowersNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutFollowersNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutFollowersInputSchema), z.lazy(() => UserUncheckedCreateWithoutFollowersInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutFollowersInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutFollowersInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutFollowersInputSchema), z.lazy(() => UserUpdateWithoutFollowersInputSchema), z.lazy(() => UserUncheckedUpdateWithoutFollowersInputSchema) ]).optional(),
}).strict();

export default UserUpdateOneRequiredWithoutFollowersNestedInputSchema;
