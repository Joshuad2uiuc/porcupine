import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PasswordResetTokenCreateWithoutUserInputSchema } from './PasswordResetTokenCreateWithoutUserInputSchema';
import { PasswordResetTokenUncheckedCreateWithoutUserInputSchema } from './PasswordResetTokenUncheckedCreateWithoutUserInputSchema';
import { PasswordResetTokenCreateOrConnectWithoutUserInputSchema } from './PasswordResetTokenCreateOrConnectWithoutUserInputSchema';
import { PasswordResetTokenCreateManyUserInputEnvelopeSchema } from './PasswordResetTokenCreateManyUserInputEnvelopeSchema';
import { PasswordResetTokenWhereUniqueInputSchema } from './PasswordResetTokenWhereUniqueInputSchema';

export const PasswordResetTokenUncheckedCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.PasswordResetTokenUncheckedCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => PasswordResetTokenCreateWithoutUserInputSchema), z.lazy(() => PasswordResetTokenCreateWithoutUserInputSchema).array(), z.lazy(() => PasswordResetTokenUncheckedCreateWithoutUserInputSchema), z.lazy(() => PasswordResetTokenUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PasswordResetTokenCreateOrConnectWithoutUserInputSchema), z.lazy(() => PasswordResetTokenCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PasswordResetTokenCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => PasswordResetTokenWhereUniqueInputSchema), z.lazy(() => PasswordResetTokenWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default PasswordResetTokenUncheckedCreateNestedManyWithoutUserInputSchema;
