import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutBlockedDomainsInputSchema } from './UserCreateWithoutBlockedDomainsInputSchema';
import { UserUncheckedCreateWithoutBlockedDomainsInputSchema } from './UserUncheckedCreateWithoutBlockedDomainsInputSchema';
import { UserCreateOrConnectWithoutBlockedDomainsInputSchema } from './UserCreateOrConnectWithoutBlockedDomainsInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';

export const UserCreateNestedOneWithoutBlockedDomainsInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutBlockedDomainsInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutBlockedDomainsInputSchema), z.lazy(() => UserUncheckedCreateWithoutBlockedDomainsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutBlockedDomainsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
}).strict();

export default UserCreateNestedOneWithoutBlockedDomainsInputSchema;
