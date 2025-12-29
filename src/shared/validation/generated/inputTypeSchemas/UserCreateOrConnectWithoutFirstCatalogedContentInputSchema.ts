import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserCreateWithoutFirstCatalogedContentInputSchema } from './UserCreateWithoutFirstCatalogedContentInputSchema';
import { UserUncheckedCreateWithoutFirstCatalogedContentInputSchema } from './UserUncheckedCreateWithoutFirstCatalogedContentInputSchema';

export const UserCreateOrConnectWithoutFirstCatalogedContentInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutFirstCatalogedContentInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutFirstCatalogedContentInputSchema), z.lazy(() => UserUncheckedCreateWithoutFirstCatalogedContentInputSchema) ]),
}).strict();

export default UserCreateOrConnectWithoutFirstCatalogedContentInputSchema;
