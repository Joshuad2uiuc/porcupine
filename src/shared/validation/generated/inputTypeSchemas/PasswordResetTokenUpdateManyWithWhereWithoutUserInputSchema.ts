import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PasswordResetTokenScalarWhereInputSchema } from './PasswordResetTokenScalarWhereInputSchema';
import { PasswordResetTokenUpdateManyMutationInputSchema } from './PasswordResetTokenUpdateManyMutationInputSchema';
import { PasswordResetTokenUncheckedUpdateManyWithoutUserInputSchema } from './PasswordResetTokenUncheckedUpdateManyWithoutUserInputSchema';

export const PasswordResetTokenUpdateManyWithWhereWithoutUserInputSchema: z.ZodType<Prisma.PasswordResetTokenUpdateManyWithWhereWithoutUserInput> = z.object({
  where: z.lazy(() => PasswordResetTokenScalarWhereInputSchema),
  data: z.union([ z.lazy(() => PasswordResetTokenUpdateManyMutationInputSchema), z.lazy(() => PasswordResetTokenUncheckedUpdateManyWithoutUserInputSchema) ]),
}).strict();

export default PasswordResetTokenUpdateManyWithWhereWithoutUserInputSchema;
