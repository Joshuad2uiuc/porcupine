import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateWithoutPasswordResetTokensInputSchema } from './UserCreateWithoutPasswordResetTokensInputSchema';
import { UserUncheckedCreateWithoutPasswordResetTokensInputSchema } from './UserUncheckedCreateWithoutPasswordResetTokensInputSchema';
import { UserCreateOrConnectWithoutPasswordResetTokensInputSchema } from './UserCreateOrConnectWithoutPasswordResetTokensInputSchema';
import { UserUpsertWithoutPasswordResetTokensInputSchema } from './UserUpsertWithoutPasswordResetTokensInputSchema';
import { UserWhereUniqueInputSchema } from './UserWhereUniqueInputSchema';
import { UserUpdateToOneWithWhereWithoutPasswordResetTokensInputSchema } from './UserUpdateToOneWithWhereWithoutPasswordResetTokensInputSchema';
import { UserUpdateWithoutPasswordResetTokensInputSchema } from './UserUpdateWithoutPasswordResetTokensInputSchema';
import { UserUncheckedUpdateWithoutPasswordResetTokensInputSchema } from './UserUncheckedUpdateWithoutPasswordResetTokensInputSchema';

export const UserUpdateOneRequiredWithoutPasswordResetTokensNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutPasswordResetTokensNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutPasswordResetTokensInputSchema), z.lazy(() => UserUncheckedCreateWithoutPasswordResetTokensInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutPasswordResetTokensInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutPasswordResetTokensInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutPasswordResetTokensInputSchema), z.lazy(() => UserUpdateWithoutPasswordResetTokensInputSchema), z.lazy(() => UserUncheckedUpdateWithoutPasswordResetTokensInputSchema) ]).optional(),
}).strict();

export default UserUpdateOneRequiredWithoutPasswordResetTokensNestedInputSchema;
