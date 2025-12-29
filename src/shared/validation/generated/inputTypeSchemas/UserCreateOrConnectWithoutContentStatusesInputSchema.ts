import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserCreateWithoutContentStatusesInputSchema } from './UserCreateWithoutContentStatusesInputSchema';
import { UserUncheckedCreateWithoutContentStatusesInputSchema } from './UserUncheckedCreateWithoutContentStatusesInputSchema';

export const UserCreateOrConnectWithoutContentStatusesInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutContentStatusesInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutContentStatusesInputSchema), z.lazy(() => UserUncheckedCreateWithoutContentStatusesInputSchema) ]),
}).strict();

export default UserCreateOrConnectWithoutContentStatusesInputSchema;
