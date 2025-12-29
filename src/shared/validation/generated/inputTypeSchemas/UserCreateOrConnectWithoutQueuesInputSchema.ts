import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserCreateWithoutQueuesInputSchema } from './UserCreateWithoutQueuesInputSchema';
import { UserUncheckedCreateWithoutQueuesInputSchema } from './UserUncheckedCreateWithoutQueuesInputSchema';

export const UserCreateOrConnectWithoutQueuesInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutQueuesInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutQueuesInputSchema), z.lazy(() => UserUncheckedCreateWithoutQueuesInputSchema) ]),
}).strict();

export default UserCreateOrConnectWithoutQueuesInputSchema;
