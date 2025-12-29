import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutPasswordResetTokensInputSchema } from './UserCreateWithoutPasswordResetTokensInputSchema';
import { UserUncheckedCreateWithoutPasswordResetTokensInputSchema } from './UserUncheckedCreateWithoutPasswordResetTokensInputSchema';
import { UserCreateOrConnectWithoutPasswordResetTokensInputSchema } from './UserCreateOrConnectWithoutPasswordResetTokensInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';

export const UserCreateNestedOneWithoutPasswordResetTokensInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutPasswordResetTokensInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutPasswordResetTokensInputSchema), z.lazy(() => UserUncheckedCreateWithoutPasswordResetTokensInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutPasswordResetTokensInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
}).strict();

export default UserCreateNestedOneWithoutPasswordResetTokensInputSchema;
