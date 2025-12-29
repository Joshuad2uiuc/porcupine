import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserUpdateWithoutListsInputSchema } from './UserUpdateWithoutListsInputSchema';
import { UserUncheckedUpdateWithoutListsInputSchema } from './UserUncheckedUpdateWithoutListsInputSchema';
import { UserCreateWithoutListsInputSchema } from './UserCreateWithoutListsInputSchema';
import { UserUncheckedCreateWithoutListsInputSchema } from './UserUncheckedCreateWithoutListsInputSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const UserUpsertWithoutListsInputSchema: z.ZodType<Prisma.UserUpsertWithoutListsInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutListsInputSchema), z.lazy(() => UserUncheckedUpdateWithoutListsInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutListsInputSchema), z.lazy(() => UserUncheckedCreateWithoutListsInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional(),
}).strict();

export default UserUpsertWithoutListsInputSchema;
