import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemCreateWithoutContentInputSchema } from './QueueItemCreateWithoutContentInputSchema';
import { QueueItemUncheckedCreateWithoutContentInputSchema } from './QueueItemUncheckedCreateWithoutContentInputSchema';
import { QueueItemCreateOrConnectWithoutContentInputSchema } from './QueueItemCreateOrConnectWithoutContentInputSchema';
import { QueueItemUpsertWithWhereUniqueWithoutContentInputSchema } from './QueueItemUpsertWithWhereUniqueWithoutContentInputSchema';
import { QueueItemCreateManyContentInputEnvelopeSchema } from './QueueItemCreateManyContentInputEnvelopeSchema';
import { QueueItemWhereUniqueInputSchema } from './QueueItemWhereUniqueInputSchema';
import { QueueItemUpdateWithWhereUniqueWithoutContentInputSchema } from './QueueItemUpdateWithWhereUniqueWithoutContentInputSchema';
import { QueueItemUpdateManyWithWhereWithoutContentInputSchema } from './QueueItemUpdateManyWithWhereWithoutContentInputSchema';
import { QueueItemScalarWhereInputSchema } from './QueueItemScalarWhereInputSchema';

export const QueueItemUncheckedUpdateManyWithoutContentNestedInputSchema: z.ZodType<Prisma.QueueItemUncheckedUpdateManyWithoutContentNestedInput> = z.object({
  create: z.union([ z.lazy(() => QueueItemCreateWithoutContentInputSchema), z.lazy(() => QueueItemCreateWithoutContentInputSchema).array(), z.lazy(() => QueueItemUncheckedCreateWithoutContentInputSchema), z.lazy(() => QueueItemUncheckedCreateWithoutContentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => QueueItemCreateOrConnectWithoutContentInputSchema), z.lazy(() => QueueItemCreateOrConnectWithoutContentInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => QueueItemUpsertWithWhereUniqueWithoutContentInputSchema), z.lazy(() => QueueItemUpsertWithWhereUniqueWithoutContentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => QueueItemCreateManyContentInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => QueueItemWhereUniqueInputSchema), z.lazy(() => QueueItemWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => QueueItemWhereUniqueInputSchema), z.lazy(() => QueueItemWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => QueueItemWhereUniqueInputSchema), z.lazy(() => QueueItemWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => QueueItemWhereUniqueInputSchema), z.lazy(() => QueueItemWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => QueueItemUpdateWithWhereUniqueWithoutContentInputSchema), z.lazy(() => QueueItemUpdateWithWhereUniqueWithoutContentInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => QueueItemUpdateManyWithWhereWithoutContentInputSchema), z.lazy(() => QueueItemUpdateManyWithWhereWithoutContentInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => QueueItemScalarWhereInputSchema), z.lazy(() => QueueItemScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default QueueItemUncheckedUpdateManyWithoutContentNestedInputSchema;
