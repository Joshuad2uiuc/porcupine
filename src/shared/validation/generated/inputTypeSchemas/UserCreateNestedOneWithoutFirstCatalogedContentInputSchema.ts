import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutFirstCatalogedContentInputSchema } from './UserCreateWithoutFirstCatalogedContentInputSchema';
import { UserUncheckedCreateWithoutFirstCatalogedContentInputSchema } from './UserUncheckedCreateWithoutFirstCatalogedContentInputSchema';
import { UserCreateOrConnectWithoutFirstCatalogedContentInputSchema } from './UserCreateOrConnectWithoutFirstCatalogedContentInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';

export const UserCreateNestedOneWithoutFirstCatalogedContentInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutFirstCatalogedContentInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutFirstCatalogedContentInputSchema), z.lazy(() => UserUncheckedCreateWithoutFirstCatalogedContentInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutFirstCatalogedContentInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
}).strict();

export default UserCreateNestedOneWithoutFirstCatalogedContentInputSchema;
