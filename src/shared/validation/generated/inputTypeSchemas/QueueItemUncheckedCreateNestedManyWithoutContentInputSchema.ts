import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemCreateWithoutContentInputSchema } from './QueueItemCreateWithoutContentInputSchema';
import { QueueItemUncheckedCreateWithoutContentInputSchema } from './QueueItemUncheckedCreateWithoutContentInputSchema';
import { QueueItemCreateOrConnectWithoutContentInputSchema } from './QueueItemCreateOrConnectWithoutContentInputSchema';
import { QueueItemCreateManyContentInputEnvelopeSchema } from './QueueItemCreateManyContentInputEnvelopeSchema';
import { QueueItemWhereUniqueInputSchema } from './QueueItemWhereUniqueInputSchema';

export const QueueItemUncheckedCreateNestedManyWithoutContentInputSchema: z.ZodType<Prisma.QueueItemUncheckedCreateNestedManyWithoutContentInput> = z.object({
  create: z.union([ z.lazy(() => QueueItemCreateWithoutContentInputSchema), z.lazy(() => QueueItemCreateWithoutContentInputSchema).array(), z.lazy(() => QueueItemUncheckedCreateWithoutContentInputSchema), z.lazy(() => QueueItemUncheckedCreateWithoutContentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => QueueItemCreateOrConnectWithoutContentInputSchema), z.lazy(() => QueueItemCreateOrConnectWithoutContentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => QueueItemCreateManyContentInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => QueueItemWhereUniqueInputSchema), z.lazy(() => QueueItemWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default QueueItemUncheckedCreateNestedManyWithoutContentInputSchema;
