import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueCreateManyUserInputSchema } from './QueueCreateManyUserInputSchema';

export const QueueCreateManyUserInputEnvelopeSchema: z.ZodType<Prisma.QueueCreateManyUserInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => QueueCreateManyUserInputSchema), z.lazy(() => QueueCreateManyUserInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default QueueCreateManyUserInputEnvelopeSchema;
