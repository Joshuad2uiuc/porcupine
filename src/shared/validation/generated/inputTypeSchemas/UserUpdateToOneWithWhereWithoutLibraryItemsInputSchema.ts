import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { UserUpdateWithoutLibraryItemsInputSchema } from './UserUpdateWithoutLibraryItemsInputSchema';
import { UserUncheckedUpdateWithoutLibraryItemsInputSchema } from './UserUncheckedUpdateWithoutLibraryItemsInputSchema';

export const UserUpdateToOneWithWhereWithoutLibraryItemsInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutLibraryItemsInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutLibraryItemsInputSchema), z.lazy(() => UserUncheckedUpdateWithoutLibraryItemsInputSchema) ]),
}).strict();

export default UserUpdateToOneWithWhereWithoutLibraryItemsInputSchema;
