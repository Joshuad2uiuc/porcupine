import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutLibraryItemsInputSchema } from './UserCreateWithoutLibraryItemsInputSchema';
import { UserUncheckedCreateWithoutLibraryItemsInputSchema } from './UserUncheckedCreateWithoutLibraryItemsInputSchema';
import { UserCreateOrConnectWithoutLibraryItemsInputSchema } from './UserCreateOrConnectWithoutLibraryItemsInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';

export const UserCreateNestedOneWithoutLibraryItemsInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutLibraryItemsInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutLibraryItemsInputSchema), z.lazy(() => UserUncheckedCreateWithoutLibraryItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutLibraryItemsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
}).strict();

export default UserCreateNestedOneWithoutLibraryItemsInputSchema;
