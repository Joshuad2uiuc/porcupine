import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutQueuesInputSchema } from './UserCreateWithoutQueuesInputSchema';
import { UserUncheckedCreateWithoutQueuesInputSchema } from './UserUncheckedCreateWithoutQueuesInputSchema';
import { UserCreateOrConnectWithoutQueuesInputSchema } from './UserCreateOrConnectWithoutQueuesInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';

export const UserCreateNestedOneWithoutQueuesInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutQueuesInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutQueuesInputSchema), z.lazy(() => UserUncheckedCreateWithoutQueuesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutQueuesInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
}).strict();

export default UserCreateNestedOneWithoutQueuesInputSchema;
