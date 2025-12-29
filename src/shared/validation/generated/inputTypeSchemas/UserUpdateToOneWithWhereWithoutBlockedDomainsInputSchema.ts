import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { UserUpdateWithoutBlockedDomainsInputSchema } from './UserUpdateWithoutBlockedDomainsInputSchema';
import { UserUncheckedUpdateWithoutBlockedDomainsInputSchema } from './UserUncheckedUpdateWithoutBlockedDomainsInputSchema';

export const UserUpdateToOneWithWhereWithoutBlockedDomainsInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutBlockedDomainsInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutBlockedDomainsInputSchema), z.lazy(() => UserUncheckedUpdateWithoutBlockedDomainsInputSchema) ]),
}).strict();

export default UserUpdateToOneWithWhereWithoutBlockedDomainsInputSchema;
