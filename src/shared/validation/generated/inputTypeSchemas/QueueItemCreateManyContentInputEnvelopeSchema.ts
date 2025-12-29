import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemCreateManyContentInputSchema } from './QueueItemCreateManyContentInputSchema';

export const QueueItemCreateManyContentInputEnvelopeSchema: z.ZodType<Prisma.QueueItemCreateManyContentInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => QueueItemCreateManyContentInputSchema), z.lazy(() => QueueItemCreateManyContentInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default QueueItemCreateManyContentInputEnvelopeSchema;
