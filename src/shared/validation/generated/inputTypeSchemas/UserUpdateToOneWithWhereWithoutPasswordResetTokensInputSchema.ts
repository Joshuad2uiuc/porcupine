import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereInputSchema } from './UserWhereInputSchema';
import { UserUpdateWithoutPasswordResetTokensInputSchema } from './UserUpdateWithoutPasswordResetTokensInputSchema';
import { UserUncheckedUpdateWithoutPasswordResetTokensInputSchema } from './UserUncheckedUpdateWithoutPasswordResetTokensInputSchema';

export const UserUpdateToOneWithWhereWithoutPasswordResetTokensInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutPasswordResetTokensInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutPasswordResetTokensInputSchema), z.lazy(() => UserUncheckedUpdateWithoutPasswordResetTokensInputSchema) ]),
}).strict();

export default UserUpdateToOneWithWhereWithoutPasswordResetTokensInputSchema;
