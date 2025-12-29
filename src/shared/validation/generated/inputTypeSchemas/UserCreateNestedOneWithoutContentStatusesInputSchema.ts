import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutContentStatusesInputSchema } from './UserCreateWithoutContentStatusesInputSchema';
import { UserUncheckedCreateWithoutContentStatusesInputSchema } from './UserUncheckedCreateWithoutContentStatusesInputSchema';
import { UserCreateOrConnectWithoutContentStatusesInputSchema } from './UserCreateOrConnectWithoutContentStatusesInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';

export const UserCreateNestedOneWithoutContentStatusesInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutContentStatusesInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutContentStatusesInputSchema), z.lazy(() => UserUncheckedCreateWithoutContentStatusesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutContentStatusesInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
}).strict();

export default UserCreateNestedOneWithoutContentStatusesInputSchema;
