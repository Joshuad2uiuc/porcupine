import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueCreateWithoutItemsInputSchema } from './QueueCreateWithoutItemsInputSchema';
import { QueueUncheckedCreateWithoutItemsInputSchema } from './QueueUncheckedCreateWithoutItemsInputSchema';
import { QueueCreateOrConnectWithoutItemsInputSchema } from './QueueCreateOrConnectWithoutItemsInputSchema';
import { QueueWhereUniqueInputSchema } from './QueueWhereUniqueInputSchema';

export const QueueCreateNestedOneWithoutItemsInputSchema: z.ZodType<Prisma.QueueCreateNestedOneWithoutItemsInput> = z.object({
  create: z.union([ z.lazy(() => QueueCreateWithoutItemsInputSchema), z.lazy(() => QueueUncheckedCreateWithoutItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => QueueCreateOrConnectWithoutItemsInputSchema).optional(),
  connect: z.lazy(() => QueueWhereUniqueInputSchema).optional(),
}).strict();

export default QueueCreateNestedOneWithoutItemsInputSchema;
