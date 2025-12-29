import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserCreateWithoutPasswordResetTokensInputSchema } from './UserCreateWithoutPasswordResetTokensInputSchema';
import { UserUncheckedCreateWithoutPasswordResetTokensInputSchema } from './UserUncheckedCreateWithoutPasswordResetTokensInputSchema';

export const UserCreateOrConnectWithoutPasswordResetTokensInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutPasswordResetTokensInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutPasswordResetTokensInputSchema), z.lazy(() => UserUncheckedCreateWithoutPasswordResetTokensInputSchema) ]),
}).strict();

export default UserCreateOrConnectWithoutPasswordResetTokensInputSchema;
