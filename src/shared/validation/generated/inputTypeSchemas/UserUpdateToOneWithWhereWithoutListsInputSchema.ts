import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { UserUpdateWithoutListsInputSchema } from './UserUpdateWithoutListsInputSchema';
import { UserUncheckedUpdateWithoutListsInputSchema } from './UserUncheckedUpdateWithoutListsInputSchema';

export const UserUpdateToOneWithWhereWithoutListsInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutListsInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutListsInputSchema), z.lazy(() => UserUncheckedUpdateWithoutListsInputSchema) ]),
}).strict();

export default UserUpdateToOneWithWhereWithoutListsInputSchema;
