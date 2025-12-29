import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserUpdateWithoutFirstCatalogedContentInputSchema } from './UserUpdateWithoutFirstCatalogedContentInputSchema';
import { UserUncheckedUpdateWithoutFirstCatalogedContentInputSchema } from './UserUncheckedUpdateWithoutFirstCatalogedContentInputSchema';
import { UserCreateWithoutFirstCatalogedContentInputSchema } from './UserCreateWithoutFirstCatalogedContentInputSchema';
import { UserUncheckedCreateWithoutFirstCatalogedContentInputSchema } from './UserUncheckedCreateWithoutFirstCatalogedContentInputSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const UserUpsertWithoutFirstCatalogedContentInputSchema: z.ZodType<Prisma.UserUpsertWithoutFirstCatalogedContentInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutFirstCatalogedContentInputSchema), z.lazy(() => UserUncheckedUpdateWithoutFirstCatalogedContentInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutFirstCatalogedContentInputSchema), z.lazy(() => UserUncheckedCreateWithoutFirstCatalogedContentInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional(),
}).strict();

export default UserUpsertWithoutFirstCatalogedContentInputSchema;
