import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutQueuesInputSchema } from './UserCreateWithoutQueuesInputSchema';
import { UserUncheckedCreateWithoutQueuesInputSchema } from './UserUncheckedCreateWithoutQueuesInputSchema';
import { UserCreateOrConnectWithoutQueuesInputSchema } from './UserCreateOrConnectWithoutQueuesInputSchema';
import { UserUpsertWithoutQueuesInputSchema } from './UserUpsertWithoutQueuesInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserUpdateToOneWithWhereWithoutQueuesInputSchema } from './UserUpdateToOneWithWhereWithoutQueuesInputSchema';
import { UserUpdateWithoutQueuesInputSchema } from './UserUpdateWithoutQueuesInputSchema';
import { UserUncheckedUpdateWithoutQueuesInputSchema } from './UserUncheckedUpdateWithoutQueuesInputSchema';

export const UserUpdateOneRequiredWithoutQueuesNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutQueuesNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutQueuesInputSchema), z.lazy(() => UserUncheckedCreateWithoutQueuesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutQueuesInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutQueuesInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutQueuesInputSchema), z.lazy(() => UserUpdateWithoutQueuesInputSchema), z.lazy(() => UserUncheckedUpdateWithoutQueuesInputSchema) ]).optional(),
}).strict();

export default UserUpdateOneRequiredWithoutQueuesNestedInputSchema;
