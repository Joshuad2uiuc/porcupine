import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PasswordResetTokenCreateManyUserInputSchema } from './PasswordResetTokenCreateManyUserInputSchema';

export const PasswordResetTokenCreateManyUserInputEnvelopeSchema: z.ZodType<Prisma.PasswordResetTokenCreateManyUserInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => PasswordResetTokenCreateManyUserInputSchema), z.lazy(() => PasswordResetTokenCreateManyUserInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default PasswordResetTokenCreateManyUserInputEnvelopeSchema;
