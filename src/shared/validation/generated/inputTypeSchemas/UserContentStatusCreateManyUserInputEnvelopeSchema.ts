import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusCreateManyUserInputSchema } from './UserContentStatusCreateManyUserInputSchema';

export const UserContentStatusCreateManyUserInputEnvelopeSchema: z.ZodType<Prisma.UserContentStatusCreateManyUserInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => UserContentStatusCreateManyUserInputSchema), z.lazy(() => UserContentStatusCreateManyUserInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default UserContentStatusCreateManyUserInputEnvelopeSchema;
