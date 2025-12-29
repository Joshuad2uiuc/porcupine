import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutListsInputSchema } from './UserCreateWithoutListsInputSchema';
import { UserUncheckedCreateWithoutListsInputSchema } from './UserUncheckedCreateWithoutListsInputSchema';
import { UserCreateOrConnectWithoutListsInputSchema } from './UserCreateOrConnectWithoutListsInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';

export const UserCreateNestedOneWithoutListsInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutListsInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutListsInputSchema), z.lazy(() => UserUncheckedCreateWithoutListsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutListsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
}).strict();

export default UserCreateNestedOneWithoutListsInputSchema;
