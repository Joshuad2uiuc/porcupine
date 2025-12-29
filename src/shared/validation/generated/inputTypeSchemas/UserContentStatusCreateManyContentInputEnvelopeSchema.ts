import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusCreateManyContentInputSchema } from './UserContentStatusCreateManyContentInputSchema';

export const UserContentStatusCreateManyContentInputEnvelopeSchema: z.ZodType<Prisma.UserContentStatusCreateManyContentInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => UserContentStatusCreateManyContentInputSchema), z.lazy(() => UserContentStatusCreateManyContentInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default UserContentStatusCreateManyContentInputEnvelopeSchema;
