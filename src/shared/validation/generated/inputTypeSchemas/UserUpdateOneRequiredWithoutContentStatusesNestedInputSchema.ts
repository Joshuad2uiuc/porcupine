import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutContentStatusesInputSchema } from './UserCreateWithoutContentStatusesInputSchema';
import { UserUncheckedCreateWithoutContentStatusesInputSchema } from './UserUncheckedCreateWithoutContentStatusesInputSchema';
import { UserCreateOrConnectWithoutContentStatusesInputSchema } from './UserCreateOrConnectWithoutContentStatusesInputSchema';
import { UserUpsertWithoutContentStatusesInputSchema } from './UserUpsertWithoutContentStatusesInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserUpdateToOneWithWhereWithoutContentStatusesInputSchema } from './UserUpdateToOneWithWhereWithoutContentStatusesInputSchema';
import { UserUpdateWithoutContentStatusesInputSchema } from './UserUpdateWithoutContentStatusesInputSchema';
import { UserUncheckedUpdateWithoutContentStatusesInputSchema } from './UserUncheckedUpdateWithoutContentStatusesInputSchema';

export const UserUpdateOneRequiredWithoutContentStatusesNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutContentStatusesNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutContentStatusesInputSchema), z.lazy(() => UserUncheckedCreateWithoutContentStatusesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutContentStatusesInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutContentStatusesInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutContentStatusesInputSchema), z.lazy(() => UserUpdateWithoutContentStatusesInputSchema), z.lazy(() => UserUncheckedUpdateWithoutContentStatusesInputSchema) ]).optional(),
}).strict();

export default UserUpdateOneRequiredWithoutContentStatusesNestedInputSchema;
