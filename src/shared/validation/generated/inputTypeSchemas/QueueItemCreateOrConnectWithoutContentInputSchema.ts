import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemWhereUniqueInputSchema } from './QueueItemWhereUniqueInputSchema';
import { QueueItemCreateWithoutContentInputSchema } from './QueueItemCreateWithoutContentInputSchema';
import { QueueItemUncheckedCreateWithoutContentInputSchema } from './QueueItemUncheckedCreateWithoutContentInputSchema';

export const QueueItemCreateOrConnectWithoutContentInputSchema: z.ZodType<Prisma.QueueItemCreateOrConnectWithoutContentInput> = z.object({
  where: z.lazy(() => QueueItemWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => QueueItemCreateWithoutContentInputSchema), z.lazy(() => QueueItemUncheckedCreateWithoutContentInputSchema) ]),
}).strict();

export default QueueItemCreateOrConnectWithoutContentInputSchema;
