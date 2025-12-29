import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { UserUpdateWithoutContentStatusesInputSchema } from './UserUpdateWithoutContentStatusesInputSchema';
import { UserUncheckedUpdateWithoutContentStatusesInputSchema } from './UserUncheckedUpdateWithoutContentStatusesInputSchema';

export const UserUpdateToOneWithWhereWithoutContentStatusesInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutContentStatusesInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutContentStatusesInputSchema), z.lazy(() => UserUncheckedUpdateWithoutContentStatusesInputSchema) ]),
}).strict();

export default UserUpdateToOneWithWhereWithoutContentStatusesInputSchema;
