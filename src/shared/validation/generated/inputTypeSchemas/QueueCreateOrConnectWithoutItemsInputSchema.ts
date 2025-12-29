import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueWhereUniqueInputSchema } from './QueueWhereUniqueInputSchema';
import { QueueCreateWithoutItemsInputSchema } from './QueueCreateWithoutItemsInputSchema';
import { QueueUncheckedCreateWithoutItemsInputSchema } from './QueueUncheckedCreateWithoutItemsInputSchema';

export const QueueCreateOrConnectWithoutItemsInputSchema: z.ZodType<Prisma.QueueCreateOrConnectWithoutItemsInput> = z.object({
  where: z.lazy(() => QueueWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => QueueCreateWithoutItemsInputSchema), z.lazy(() => QueueUncheckedCreateWithoutItemsInputSchema) ]),
}).strict();

export default QueueCreateOrConnectWithoutItemsInputSchema;
