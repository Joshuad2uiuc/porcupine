import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueWhereUniqueInputSchema } from './QueueWhereUniqueInputSchema';
import { QueueUpdateWithoutUserInputSchema } from './QueueUpdateWithoutUserInputSchema';
import { QueueUncheckedUpdateWithoutUserInputSchema } from './QueueUncheckedUpdateWithoutUserInputSchema';

export const QueueUpdateWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.QueueUpdateWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => QueueWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => QueueUpdateWithoutUserInputSchema), z.lazy(() => QueueUncheckedUpdateWithoutUserInputSchema) ]),
}).strict();

export default QueueUpdateWithWhereUniqueWithoutUserInputSchema;
