import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemScalarWhereInputSchema } from './QueueItemScalarWhereInputSchema';
import { QueueItemUpdateManyMutationInputSchema } from './QueueItemUpdateManyMutationInputSchema';
import { QueueItemUncheckedUpdateManyWithoutQueueInputSchema } from './QueueItemUncheckedUpdateManyWithoutQueueInputSchema';

export const QueueItemUpdateManyWithWhereWithoutQueueInputSchema: z.ZodType<Prisma.QueueItemUpdateManyWithWhereWithoutQueueInput> = z.object({
  where: z.lazy(() => QueueItemScalarWhereInputSchema),
  data: z.union([ z.lazy(() => QueueItemUpdateManyMutationInputSchema), z.lazy(() => QueueItemUncheckedUpdateManyWithoutQueueInputSchema) ]),
}).strict();

export default QueueItemUpdateManyWithWhereWithoutQueueInputSchema;
