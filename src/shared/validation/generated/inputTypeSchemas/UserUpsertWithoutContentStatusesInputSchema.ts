import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserUpdateWithoutContentStatusesInputSchema } from './UserUpdateWithoutContentStatusesInputSchema';
import { UserUncheckedUpdateWithoutContentStatusesInputSchema } from './UserUncheckedUpdateWithoutContentStatusesInputSchema';
import { UserCreateWithoutContentStatusesInputSchema } from './UserCreateWithoutContentStatusesInputSchema';
import { UserUncheckedCreateWithoutContentStatusesInputSchema } from './UserUncheckedCreateWithoutContentStatusesInputSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const UserUpsertWithoutContentStatusesInputSchema: z.ZodType<Prisma.UserUpsertWithoutContentStatusesInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutContentStatusesInputSchema), z.lazy(() => UserUncheckedUpdateWithoutContentStatusesInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutContentStatusesInputSchema), z.lazy(() => UserUncheckedCreateWithoutContentStatusesInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional(),
}).strict();

export default UserUpsertWithoutContentStatusesInputSchema;
