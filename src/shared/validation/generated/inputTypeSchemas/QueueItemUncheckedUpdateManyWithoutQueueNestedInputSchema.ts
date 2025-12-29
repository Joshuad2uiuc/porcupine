import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemCreateWithoutQueueInputSchema } from './QueueItemCreateWithoutQueueInputSchema';
import { QueueItemUncheckedCreateWithoutQueueInputSchema } from './QueueItemUncheckedCreateWithoutQueueInputSchema';
import { QueueItemCreateOrConnectWithoutQueueInputSchema } from './QueueItemCreateOrConnectWithoutQueueInputSchema';
import { QueueItemUpsertWithWhereUniqueWithoutQueueInputSchema } from './QueueItemUpsertWithWhereUniqueWithoutQueueInputSchema';
import { QueueItemCreateManyQueueInputEnvelopeSchema } from './QueueItemCreateManyQueueInputEnvelopeSchema';
import { QueueItemWhereUniqueInputSchema } from './QueueItemWhereUniqueInputSchema';
import { QueueItemUpdateWithWhereUniqueWithoutQueueInputSchema } from './QueueItemUpdateWithWhereUniqueWithoutQueueInputSchema';
import { QueueItemUpdateManyWithWhereWithoutQueueInputSchema } from './QueueItemUpdateManyWithWhereWithoutQueueInputSchema';
import { QueueItemScalarWhereInputSchema } from './QueueItemScalarWhereInputSchema';

export const QueueItemUncheckedUpdateManyWithoutQueueNestedInputSchema: z.ZodType<Prisma.QueueItemUncheckedUpdateManyWithoutQueueNestedInput> = z.object({
  create: z.union([ z.lazy(() => QueueItemCreateWithoutQueueInputSchema), z.lazy(() => QueueItemCreateWithoutQueueInputSchema).array(), z.lazy(() => QueueItemUncheckedCreateWithoutQueueInputSchema), z.lazy(() => QueueItemUncheckedCreateWithoutQueueInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => QueueItemCreateOrConnectWithoutQueueInputSchema), z.lazy(() => QueueItemCreateOrConnectWithoutQueueInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => QueueItemUpsertWithWhereUniqueWithoutQueueInputSchema), z.lazy(() => QueueItemUpsertWithWhereUniqueWithoutQueueInputSchema).array() ]).optional(),
  createMany: z.lazy(() => QueueItemCreateManyQueueInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => QueueItemWhereUniqueInputSchema), z.lazy(() => QueueItemWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => QueueItemWhereUniqueInputSchema), z.lazy(() => QueueItemWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => QueueItemWhereUniqueInputSchema), z.lazy(() => QueueItemWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => QueueItemWhereUniqueInputSchema), z.lazy(() => QueueItemWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => QueueItemUpdateWithWhereUniqueWithoutQueueInputSchema), z.lazy(() => QueueItemUpdateWithWhereUniqueWithoutQueueInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => QueueItemUpdateManyWithWhereWithoutQueueInputSchema), z.lazy(() => QueueItemUpdateManyWithWhereWithoutQueueInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => QueueItemScalarWhereInputSchema), z.lazy(() => QueueItemScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default QueueItemUncheckedUpdateManyWithoutQueueNestedInputSchema;
