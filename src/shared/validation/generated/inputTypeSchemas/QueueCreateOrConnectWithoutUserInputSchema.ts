import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueWhereUniqueInputSchema } from './QueueWhereUniqueInputSchema';
import { QueueCreateWithoutUserInputSchema } from './QueueCreateWithoutUserInputSchema';
import { QueueUncheckedCreateWithoutUserInputSchema } from './QueueUncheckedCreateWithoutUserInputSchema';

export const QueueCreateOrConnectWithoutUserInputSchema: z.ZodType<Prisma.QueueCreateOrConnectWithoutUserInput> = z.object({
  where: z.lazy(() => QueueWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => QueueCreateWithoutUserInputSchema), z.lazy(() => QueueUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export default QueueCreateOrConnectWithoutUserInputSchema;
