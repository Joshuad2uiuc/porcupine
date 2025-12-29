import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueWhereUniqueInputSchema } from './QueueWhereUniqueInputSchema';
import { QueueUpdateWithoutUserInputSchema } from './QueueUpdateWithoutUserInputSchema';
import { QueueUncheckedUpdateWithoutUserInputSchema } from './QueueUncheckedUpdateWithoutUserInputSchema';
import { QueueCreateWithoutUserInputSchema } from './QueueCreateWithoutUserInputSchema';
import { QueueUncheckedCreateWithoutUserInputSchema } from './QueueUncheckedCreateWithoutUserInputSchema';

export const QueueUpsertWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.QueueUpsertWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => QueueWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => QueueUpdateWithoutUserInputSchema), z.lazy(() => QueueUncheckedUpdateWithoutUserInputSchema) ]),
  create: z.union([ z.lazy(() => QueueCreateWithoutUserInputSchema), z.lazy(() => QueueUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export default QueueUpsertWithWhereUniqueWithoutUserInputSchema;
