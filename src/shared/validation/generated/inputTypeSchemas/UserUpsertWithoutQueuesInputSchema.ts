import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserUpdateWithoutQueuesInputSchema } from './UserUpdateWithoutQueuesInputSchema';
import { UserUncheckedUpdateWithoutQueuesInputSchema } from './UserUncheckedUpdateWithoutQueuesInputSchema';
import { UserCreateWithoutQueuesInputSchema } from './UserCreateWithoutQueuesInputSchema';
import { UserUncheckedCreateWithoutQueuesInputSchema } from './UserUncheckedCreateWithoutQueuesInputSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const UserUpsertWithoutQueuesInputSchema: z.ZodType<Prisma.UserUpsertWithoutQueuesInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutQueuesInputSchema), z.lazy(() => UserUncheckedUpdateWithoutQueuesInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutQueuesInputSchema), z.lazy(() => UserUncheckedCreateWithoutQueuesInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional(),
}).strict();

export default UserUpsertWithoutQueuesInputSchema;
