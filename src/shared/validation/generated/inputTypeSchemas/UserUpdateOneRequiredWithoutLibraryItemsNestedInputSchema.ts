import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutLibraryItemsInputSchema } from './UserCreateWithoutLibraryItemsInputSchema';
import { UserUncheckedCreateWithoutLibraryItemsInputSchema } from './UserUncheckedCreateWithoutLibraryItemsInputSchema';
import { UserCreateOrConnectWithoutLibraryItemsInputSchema } from './UserCreateOrConnectWithoutLibraryItemsInputSchema';
import { UserUpsertWithoutLibraryItemsInputSchema } from './UserUpsertWithoutLibraryItemsInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserUpdateToOneWithWhereWithoutLibraryItemsInputSchema } from './UserUpdateToOneWithWhereWithoutLibraryItemsInputSchema';
import { UserUpdateWithoutLibraryItemsInputSchema } from './UserUpdateWithoutLibraryItemsInputSchema';
import { UserUncheckedUpdateWithoutLibraryItemsInputSchema } from './UserUncheckedUpdateWithoutLibraryItemsInputSchema';

export const UserUpdateOneRequiredWithoutLibraryItemsNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutLibraryItemsNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutLibraryItemsInputSchema), z.lazy(() => UserUncheckedCreateWithoutLibraryItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutLibraryItemsInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutLibraryItemsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutLibraryItemsInputSchema), z.lazy(() => UserUpdateWithoutLibraryItemsInputSchema), z.lazy(() => UserUncheckedUpdateWithoutLibraryItemsInputSchema) ]).optional(),
}).strict();

export default UserUpdateOneRequiredWithoutLibraryItemsNestedInputSchema;
