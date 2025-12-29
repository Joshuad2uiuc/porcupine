import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemWhereUniqueInputSchema } from './QueueItemWhereUniqueInputSchema';
import { QueueItemUpdateWithoutQueueInputSchema } from './QueueItemUpdateWithoutQueueInputSchema';
import { QueueItemUncheckedUpdateWithoutQueueInputSchema } from './QueueItemUncheckedUpdateWithoutQueueInputSchema';

export const QueueItemUpdateWithWhereUniqueWithoutQueueInputSchema: z.ZodType<Prisma.QueueItemUpdateWithWhereUniqueWithoutQueueInput> = z.object({
  where: z.lazy(() => QueueItemWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => QueueItemUpdateWithoutQueueInputSchema), z.lazy(() => QueueItemUncheckedUpdateWithoutQueueInputSchema) ]),
}).strict();

export default QueueItemUpdateWithWhereUniqueWithoutQueueInputSchema;
