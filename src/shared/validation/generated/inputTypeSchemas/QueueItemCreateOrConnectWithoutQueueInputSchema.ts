import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemWhereUniqueInputSchema } from './QueueItemWhereUniqueInputSchema';
import { QueueItemCreateWithoutQueueInputSchema } from './QueueItemCreateWithoutQueueInputSchema';
import { QueueItemUncheckedCreateWithoutQueueInputSchema } from './QueueItemUncheckedCreateWithoutQueueInputSchema';

export const QueueItemCreateOrConnectWithoutQueueInputSchema: z.ZodType<Prisma.QueueItemCreateOrConnectWithoutQueueInput> = z.object({
  where: z.lazy(() => QueueItemWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => QueueItemCreateWithoutQueueInputSchema), z.lazy(() => QueueItemUncheckedCreateWithoutQueueInputSchema) ]),
}).strict();

export default QueueItemCreateOrConnectWithoutQueueInputSchema;
