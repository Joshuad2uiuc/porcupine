import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { UserUpdateWithoutQueuesInputSchema } from './UserUpdateWithoutQueuesInputSchema';
import { UserUncheckedUpdateWithoutQueuesInputSchema } from './UserUncheckedUpdateWithoutQueuesInputSchema';

export const UserUpdateToOneWithWhereWithoutQueuesInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutQueuesInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutQueuesInputSchema), z.lazy(() => UserUncheckedUpdateWithoutQueuesInputSchema) ]),
}).strict();

export default UserUpdateToOneWithWhereWithoutQueuesInputSchema;
