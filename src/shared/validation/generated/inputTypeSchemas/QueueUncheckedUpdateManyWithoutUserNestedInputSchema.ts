import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueCreateWithoutUserInputSchema } from './QueueCreateWithoutUserInputSchema';
import { QueueUncheckedCreateWithoutUserInputSchema } from './QueueUncheckedCreateWithoutUserInputSchema';
import { QueueCreateOrConnectWithoutUserInputSchema } from './QueueCreateOrConnectWithoutUserInputSchema';
import { QueueUpsertWithWhereUniqueWithoutUserInputSchema } from './QueueUpsertWithWhereUniqueWithoutUserInputSchema';
import { QueueCreateManyUserInputEnvelopeSchema } from './QueueCreateManyUserInputEnvelopeSchema';
import { QueueWhereUniqueInputSchema } from './QueueWhereUniqueInputSchema';
import { QueueUpdateWithWhereUniqueWithoutUserInputSchema } from './QueueUpdateWithWhereUniqueWithoutUserInputSchema';
import { QueueUpdateManyWithWhereWithoutUserInputSchema } from './QueueUpdateManyWithWhereWithoutUserInputSchema';
import { QueueScalarWhereInputSchema } from './QueueScalarWhereInputSchema';

export const QueueUncheckedUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.QueueUncheckedUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => QueueCreateWithoutUserInputSchema), z.lazy(() => QueueCreateWithoutUserInputSchema).array(), z.lazy(() => QueueUncheckedCreateWithoutUserInputSchema), z.lazy(() => QueueUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => QueueCreateOrConnectWithoutUserInputSchema), z.lazy(() => QueueCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => QueueUpsertWithWhereUniqueWithoutUserInputSchema), z.lazy(() => QueueUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => QueueCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => QueueWhereUniqueInputSchema), z.lazy(() => QueueWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => QueueWhereUniqueInputSchema), z.lazy(() => QueueWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => QueueWhereUniqueInputSchema), z.lazy(() => QueueWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => QueueWhereUniqueInputSchema), z.lazy(() => QueueWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => QueueUpdateWithWhereUniqueWithoutUserInputSchema), z.lazy(() => QueueUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => QueueUpdateManyWithWhereWithoutUserInputSchema), z.lazy(() => QueueUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => QueueScalarWhereInputSchema), z.lazy(() => QueueScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default QueueUncheckedUpdateManyWithoutUserNestedInputSchema;
