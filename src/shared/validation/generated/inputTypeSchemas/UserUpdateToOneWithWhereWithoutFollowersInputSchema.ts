import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { UserUpdateWithoutFollowersInputSchema } from './UserUpdateWithoutFollowersInputSchema';
import { UserUncheckedUpdateWithoutFollowersInputSchema } from './UserUncheckedUpdateWithoutFollowersInputSchema';

export const UserUpdateToOneWithWhereWithoutFollowersInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutFollowersInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutFollowersInputSchema), z.lazy(() => UserUncheckedUpdateWithoutFollowersInputSchema) ]),
}).strict();

export default UserUpdateToOneWithWhereWithoutFollowersInputSchema;
