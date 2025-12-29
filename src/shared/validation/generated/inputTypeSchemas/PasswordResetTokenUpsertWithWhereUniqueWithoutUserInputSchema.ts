import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PasswordResetTokenWhereUniqueInputSchema } from './PasswordResetTokenWhereUniqueInputSchema';
import { PasswordResetTokenUpdateWithoutUserInputSchema } from './PasswordResetTokenUpdateWithoutUserInputSchema';
import { PasswordResetTokenUncheckedUpdateWithoutUserInputSchema } from './PasswordResetTokenUncheckedUpdateWithoutUserInputSchema';
import { PasswordResetTokenCreateWithoutUserInputSchema } from './PasswordResetTokenCreateWithoutUserInputSchema';
import { PasswordResetTokenUncheckedCreateWithoutUserInputSchema } from './PasswordResetTokenUncheckedCreateWithoutUserInputSchema';

export const PasswordResetTokenUpsertWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.PasswordResetTokenUpsertWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => PasswordResetTokenWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => PasswordResetTokenUpdateWithoutUserInputSchema), z.lazy(() => PasswordResetTokenUncheckedUpdateWithoutUserInputSchema) ]),
  create: z.union([ z.lazy(() => PasswordResetTokenCreateWithoutUserInputSchema), z.lazy(() => PasswordResetTokenUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export default PasswordResetTokenUpsertWithWhereUniqueWithoutUserInputSchema;
