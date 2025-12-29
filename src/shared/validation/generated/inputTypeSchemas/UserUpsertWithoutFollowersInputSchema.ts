import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserUpdateWithoutFollowersInputSchema } from './UserUpdateWithoutFollowersInputSchema';
import { UserUncheckedUpdateWithoutFollowersInputSchema } from './UserUncheckedUpdateWithoutFollowersInputSchema';
import { UserCreateWithoutFollowersInputSchema } from './UserCreateWithoutFollowersInputSchema';
import { UserUncheckedCreateWithoutFollowersInputSchema } from './UserUncheckedCreateWithoutFollowersInputSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const UserUpsertWithoutFollowersInputSchema: z.ZodType<Prisma.UserUpsertWithoutFollowersInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutFollowersInputSchema), z.lazy(() => UserUncheckedUpdateWithoutFollowersInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutFollowersInputSchema), z.lazy(() => UserUncheckedCreateWithoutFollowersInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional(),
}).strict();

export default UserUpsertWithoutFollowersInputSchema;
