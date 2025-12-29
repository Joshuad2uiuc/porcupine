import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserCreateWithoutBlockedDomainsInputSchema } from './UserCreateWithoutBlockedDomainsInputSchema';
import { UserUncheckedCreateWithoutBlockedDomainsInputSchema } from './UserUncheckedCreateWithoutBlockedDomainsInputSchema';

export const UserCreateOrConnectWithoutBlockedDomainsInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutBlockedDomainsInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutBlockedDomainsInputSchema), z.lazy(() => UserUncheckedCreateWithoutBlockedDomainsInputSchema) ]),
}).strict();

export default UserCreateOrConnectWithoutBlockedDomainsInputSchema;
