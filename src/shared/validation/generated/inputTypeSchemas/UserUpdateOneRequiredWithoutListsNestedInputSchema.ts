import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutListsInputSchema } from './UserCreateWithoutListsInputSchema';
import { UserUncheckedCreateWithoutListsInputSchema } from './UserUncheckedCreateWithoutListsInputSchema';
import { UserCreateOrConnectWithoutListsInputSchema } from './UserCreateOrConnectWithoutListsInputSchema';
import { UserUpsertWithoutListsInputSchema } from './UserUpsertWithoutListsInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserUpdateToOneWithWhereWithoutListsInputSchema } from './UserUpdateToOneWithWhereWithoutListsInputSchema';
import { UserUpdateWithoutListsInputSchema } from './UserUpdateWithoutListsInputSchema';
import { UserUncheckedUpdateWithoutListsInputSchema } from './UserUncheckedUpdateWithoutListsInputSchema';

export const UserUpdateOneRequiredWithoutListsNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutListsNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutListsInputSchema), z.lazy(() => UserUncheckedCreateWithoutListsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutListsInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutListsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutListsInputSchema), z.lazy(() => UserUpdateWithoutListsInputSchema), z.lazy(() => UserUncheckedUpdateWithoutListsInputSchema) ]).optional(),
}).strict();

export default UserUpdateOneRequiredWithoutListsNestedInputSchema;
