import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserCreateWithoutLibraryItemsInputSchema } from './UserCreateWithoutLibraryItemsInputSchema';
import { UserUncheckedCreateWithoutLibraryItemsInputSchema } from './UserUncheckedCreateWithoutLibraryItemsInputSchema';

export const UserCreateOrConnectWithoutLibraryItemsInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutLibraryItemsInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutLibraryItemsInputSchema), z.lazy(() => UserUncheckedCreateWithoutLibraryItemsInputSchema) ]),
}).strict();

export default UserCreateOrConnectWithoutLibraryItemsInputSchema;
