import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutFirstCatalogedContentInputSchema } from './UserCreateWithoutFirstCatalogedContentInputSchema';
import { UserUncheckedCreateWithoutFirstCatalogedContentInputSchema } from './UserUncheckedCreateWithoutFirstCatalogedContentInputSchema';
import { UserCreateOrConnectWithoutFirstCatalogedContentInputSchema } from './UserCreateOrConnectWithoutFirstCatalogedContentInputSchema';
import { UserUpsertWithoutFirstCatalogedContentInputSchema } from './UserUpsertWithoutFirstCatalogedContentInputSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserUpdateToOneWithWhereWithoutFirstCatalogedContentInputSchema } from './UserUpdateToOneWithWhereWithoutFirstCatalogedContentInputSchema';
import { UserUpdateWithoutFirstCatalogedContentInputSchema } from './UserUpdateWithoutFirstCatalogedContentInputSchema';
import { UserUncheckedUpdateWithoutFirstCatalogedContentInputSchema } from './UserUncheckedUpdateWithoutFirstCatalogedContentInputSchema';

export const UserUpdateOneWithoutFirstCatalogedContentNestedInputSchema: z.ZodType<Prisma.UserUpdateOneWithoutFirstCatalogedContentNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutFirstCatalogedContentInputSchema), z.lazy(() => UserUncheckedCreateWithoutFirstCatalogedContentInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutFirstCatalogedContentInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutFirstCatalogedContentInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => UserWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => UserWhereInputSchema) ]).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutFirstCatalogedContentInputSchema), z.lazy(() => UserUpdateWithoutFirstCatalogedContentInputSchema), z.lazy(() => UserUncheckedUpdateWithoutFirstCatalogedContentInputSchema) ]).optional(),
}).strict();

export default UserUpdateOneWithoutFirstCatalogedContentNestedInputSchema;
