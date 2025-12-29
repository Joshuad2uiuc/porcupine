import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserUpdateWithoutPasswordResetTokensInputSchema } from './UserUpdateWithoutPasswordResetTokensInputSchema';
import { UserUncheckedUpdateWithoutPasswordResetTokensInputSchema } from './UserUncheckedUpdateWithoutPasswordResetTokensInputSchema';
import { UserCreateWithoutPasswordResetTokensInputSchema } from './UserCreateWithoutPasswordResetTokensInputSchema';
import { UserUncheckedCreateWithoutPasswordResetTokensInputSchema } from './UserUncheckedCreateWithoutPasswordResetTokensInputSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const UserUpsertWithoutPasswordResetTokensInputSchema: z.ZodType<Prisma.UserUpsertWithoutPasswordResetTokensInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutPasswordResetTokensInputSchema), z.lazy(() => UserUncheckedUpdateWithoutPasswordResetTokensInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutPasswordResetTokensInputSchema), z.lazy(() => UserUncheckedCreateWithoutPasswordResetTokensInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional(),
}).strict();

export default UserUpsertWithoutPasswordResetTokensInputSchema;
