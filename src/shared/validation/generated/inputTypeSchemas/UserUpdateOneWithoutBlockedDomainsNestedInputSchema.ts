import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutBlockedDomainsInputSchema } from './UserCreateWithoutBlockedDomainsInputSchema';
import { UserUncheckedCreateWithoutBlockedDomainsInputSchema } from './UserUncheckedCreateWithoutBlockedDomainsInputSchema';
import { UserCreateOrConnectWithoutBlockedDomainsInputSchema } from './UserCreateOrConnectWithoutBlockedDomainsInputSchema';
import { UserUpsertWithoutBlockedDomainsInputSchema } from './UserUpsertWithoutBlockedDomainsInputSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserUpdateToOneWithWhereWithoutBlockedDomainsInputSchema } from './UserUpdateToOneWithWhereWithoutBlockedDomainsInputSchema';
import { UserUpdateWithoutBlockedDomainsInputSchema } from './UserUpdateWithoutBlockedDomainsInputSchema';
import { UserUncheckedUpdateWithoutBlockedDomainsInputSchema } from './UserUncheckedUpdateWithoutBlockedDomainsInputSchema';

export const UserUpdateOneWithoutBlockedDomainsNestedInputSchema: z.ZodType<Prisma.UserUpdateOneWithoutBlockedDomainsNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutBlockedDomainsInputSchema), z.lazy(() => UserUncheckedCreateWithoutBlockedDomainsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutBlockedDomainsInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutBlockedDomainsInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => UserWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => UserWhereInputSchema) ]).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutBlockedDomainsInputSchema), z.lazy(() => UserUpdateWithoutBlockedDomainsInputSchema), z.lazy(() => UserUncheckedUpdateWithoutBlockedDomainsInputSchema) ]).optional(),
}).strict();

export default UserUpdateOneWithoutBlockedDomainsNestedInputSchema;
