import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemWhereUniqueInputSchema } from './QueueItemWhereUniqueInputSchema';
import { QueueItemUpdateWithoutQueueInputSchema } from './QueueItemUpdateWithoutQueueInputSchema';
import { QueueItemUncheckedUpdateWithoutQueueInputSchema } from './QueueItemUncheckedUpdateWithoutQueueInputSchema';
import { QueueItemCreateWithoutQueueInputSchema } from './QueueItemCreateWithoutQueueInputSchema';
import { QueueItemUncheckedCreateWithoutQueueInputSchema } from './QueueItemUncheckedCreateWithoutQueueInputSchema';

export const QueueItemUpsertWithWhereUniqueWithoutQueueInputSchema: z.ZodType<Prisma.QueueItemUpsertWithWhereUniqueWithoutQueueInput> = z.object({
  where: z.lazy(() => QueueItemWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => QueueItemUpdateWithoutQueueInputSchema), z.lazy(() => QueueItemUncheckedUpdateWithoutQueueInputSchema) ]),
  create: z.union([ z.lazy(() => QueueItemCreateWithoutQueueInputSchema), z.lazy(() => QueueItemUncheckedCreateWithoutQueueInputSchema) ]),
}).strict();

export default QueueItemUpsertWithWhereUniqueWithoutQueueInputSchema;
