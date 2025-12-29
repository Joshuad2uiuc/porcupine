import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserUpdateWithoutLibraryItemsInputSchema } from './UserUpdateWithoutLibraryItemsInputSchema';
import { UserUncheckedUpdateWithoutLibraryItemsInputSchema } from './UserUncheckedUpdateWithoutLibraryItemsInputSchema';
import { UserCreateWithoutLibraryItemsInputSchema } from './UserCreateWithoutLibraryItemsInputSchema';
import { UserUncheckedCreateWithoutLibraryItemsInputSchema } from './UserUncheckedCreateWithoutLibraryItemsInputSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const UserUpsertWithoutLibraryItemsInputSchema: z.ZodType<Prisma.UserUpsertWithoutLibraryItemsInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutLibraryItemsInputSchema), z.lazy(() => UserUncheckedUpdateWithoutLibraryItemsInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutLibraryItemsInputSchema), z.lazy(() => UserUncheckedCreateWithoutLibraryItemsInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional(),
}).strict();

export default UserUpsertWithoutLibraryItemsInputSchema;
