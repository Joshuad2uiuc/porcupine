import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserCreateWithoutListsInputSchema } from './UserCreateWithoutListsInputSchema';
import { UserUncheckedCreateWithoutListsInputSchema } from './UserUncheckedCreateWithoutListsInputSchema';

export const UserCreateOrConnectWithoutListsInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutListsInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutListsInputSchema), z.lazy(() => UserUncheckedCreateWithoutListsInputSchema) ]),
}).strict();

export default UserCreateOrConnectWithoutListsInputSchema;
