import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueCreateWithoutUserInputSchema } from './QueueCreateWithoutUserInputSchema';
import { QueueUncheckedCreateWithoutUserInputSchema } from './QueueUncheckedCreateWithoutUserInputSchema';
import { QueueCreateOrConnectWithoutUserInputSchema } from './QueueCreateOrConnectWithoutUserInputSchema';
import { QueueCreateManyUserInputEnvelopeSchema } from './QueueCreateManyUserInputEnvelopeSchema';
import { QueueWhereUniqueInputSchema } from './QueueWhereUniqueInputSchema';

export const QueueUncheckedCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.QueueUncheckedCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => QueueCreateWithoutUserInputSchema), z.lazy(() => QueueCreateWithoutUserInputSchema).array(), z.lazy(() => QueueUncheckedCreateWithoutUserInputSchema), z.lazy(() => QueueUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => QueueCreateOrConnectWithoutUserInputSchema), z.lazy(() => QueueCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => QueueCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => QueueWhereUniqueInputSchema), z.lazy(() => QueueWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default QueueUncheckedCreateNestedManyWithoutUserInputSchema;
