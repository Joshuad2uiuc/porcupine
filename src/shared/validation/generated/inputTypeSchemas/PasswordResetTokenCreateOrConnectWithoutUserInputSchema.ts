import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PasswordResetTokenWhereUniqueInputSchema } from './PasswordResetTokenWhereUniqueInputSchema';
import { PasswordResetTokenCreateWithoutUserInputSchema } from './PasswordResetTokenCreateWithoutUserInputSchema';
import { PasswordResetTokenUncheckedCreateWithoutUserInputSchema } from './PasswordResetTokenUncheckedCreateWithoutUserInputSchema';

export const PasswordResetTokenCreateOrConnectWithoutUserInputSchema: z.ZodType<Prisma.PasswordResetTokenCreateOrConnectWithoutUserInput> = z.object({
  where: z.lazy(() => PasswordResetTokenWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => PasswordResetTokenCreateWithoutUserInputSchema), z.lazy(() => PasswordResetTokenUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export default PasswordResetTokenCreateOrConnectWithoutUserInputSchema;
