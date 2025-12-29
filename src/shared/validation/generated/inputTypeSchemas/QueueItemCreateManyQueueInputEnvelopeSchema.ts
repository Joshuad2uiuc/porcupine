import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemCreateManyQueueInputSchema } from './QueueItemCreateManyQueueInputSchema';

export const QueueItemCreateManyQueueInputEnvelopeSchema: z.ZodType<Prisma.QueueItemCreateManyQueueInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => QueueItemCreateManyQueueInputSchema), z.lazy(() => QueueItemCreateManyQueueInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default QueueItemCreateManyQueueInputEnvelopeSchema;
