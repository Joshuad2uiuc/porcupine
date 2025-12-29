import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemCreateWithoutQueueInputSchema } from './QueueItemCreateWithoutQueueInputSchema';
import { QueueItemUncheckedCreateWithoutQueueInputSchema } from './QueueItemUncheckedCreateWithoutQueueInputSchema';
import { QueueItemCreateOrConnectWithoutQueueInputSchema } from './QueueItemCreateOrConnectWithoutQueueInputSchema';
import { QueueItemCreateManyQueueInputEnvelopeSchema } from './QueueItemCreateManyQueueInputEnvelopeSchema';
import { QueueItemWhereUniqueInputSchema } from './QueueItemWhereUniqueInputSchema';

export const QueueItemUncheckedCreateNestedManyWithoutQueueInputSchema: z.ZodType<Prisma.QueueItemUncheckedCreateNestedManyWithoutQueueInput> = z.object({
  create: z.union([ z.lazy(() => QueueItemCreateWithoutQueueInputSchema), z.lazy(() => QueueItemCreateWithoutQueueInputSchema).array(), z.lazy(() => QueueItemUncheckedCreateWithoutQueueInputSchema), z.lazy(() => QueueItemUncheckedCreateWithoutQueueInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => QueueItemCreateOrConnectWithoutQueueInputSchema), z.lazy(() => QueueItemCreateOrConnectWithoutQueueInputSchema).array() ]).optional(),
  createMany: z.lazy(() => QueueItemCreateManyQueueInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => QueueItemWhereUniqueInputSchema), z.lazy(() => QueueItemWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default QueueItemUncheckedCreateNestedManyWithoutQueueInputSchema;
