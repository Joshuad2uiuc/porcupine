import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { UserUpdateWithoutFirstCatalogedContentInputSchema } from './UserUpdateWithoutFirstCatalogedContentInputSchema';
import { UserUncheckedUpdateWithoutFirstCatalogedContentInputSchema } from './UserUncheckedUpdateWithoutFirstCatalogedContentInputSchema';

export const UserUpdateToOneWithWhereWithoutFirstCatalogedContentInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutFirstCatalogedContentInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutFirstCatalogedContentInputSchema), z.lazy(() => UserUncheckedUpdateWithoutFirstCatalogedContentInputSchema) ]),
}).strict();

export default UserUpdateToOneWithWhereWithoutFirstCatalogedContentInputSchema;
