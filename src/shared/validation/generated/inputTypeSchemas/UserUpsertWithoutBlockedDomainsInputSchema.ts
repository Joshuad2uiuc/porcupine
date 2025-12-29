import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserUpdateWithoutBlockedDomainsInputSchema } from './UserUpdateWithoutBlockedDomainsInputSchema';
import { UserUncheckedUpdateWithoutBlockedDomainsInputSchema } from './UserUncheckedUpdateWithoutBlockedDomainsInputSchema';
import { UserCreateWithoutBlockedDomainsInputSchema } from './UserCreateWithoutBlockedDomainsInputSchema';
import { UserUncheckedCreateWithoutBlockedDomainsInputSchema } from './UserUncheckedCreateWithoutBlockedDomainsInputSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const UserUpsertWithoutBlockedDomainsInputSchema: z.ZodType<Prisma.UserUpsertWithoutBlockedDomainsInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutBlockedDomainsInputSchema), z.lazy(() => UserUncheckedUpdateWithoutBlockedDomainsInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutBlockedDomainsInputSchema), z.lazy(() => UserUncheckedCreateWithoutBlockedDomainsInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional(),
}).strict();

export default UserUpsertWithoutBlockedDomainsInputSchema;
