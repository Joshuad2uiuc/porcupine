import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PasswordResetTokenWhereUniqueInputSchema } from './PasswordResetTokenWhereUniqueInputSchema';
import { PasswordResetTokenUpdateWithoutUserInputSchema } from './PasswordResetTokenUpdateWithoutUserInputSchema';
import { PasswordResetTokenUncheckedUpdateWithoutUserInputSchema } from './PasswordResetTokenUncheckedUpdateWithoutUserInputSchema';

export const PasswordResetTokenUpdateWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.PasswordResetTokenUpdateWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => PasswordResetTokenWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => PasswordResetTokenUpdateWithoutUserInputSchema), z.lazy(() => PasswordResetTokenUncheckedUpdateWithoutUserInputSchema) ]),
}).strict();

export default PasswordResetTokenUpdateWithWhereUniqueWithoutUserInputSchema;
