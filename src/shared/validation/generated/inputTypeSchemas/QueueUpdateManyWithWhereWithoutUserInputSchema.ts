import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueScalarWhereInputSchema } from './QueueScalarWhereInputSchema';
import { QueueUpdateManyMutationInputSchema } from './QueueUpdateManyMutationInputSchema';
import { QueueUncheckedUpdateManyWithoutUserInputSchema } from './QueueUncheckedUpdateManyWithoutUserInputSchema';

export const QueueUpdateManyWithWhereWithoutUserInputSchema: z.ZodType<Prisma.QueueUpdateManyWithWhereWithoutUserInput> = z.object({
  where: z.lazy(() => QueueScalarWhereInputSchema),
  data: z.union([ z.lazy(() => QueueUpdateManyMutationInputSchema), z.lazy(() => QueueUncheckedUpdateManyWithoutUserInputSchema) ]),
}).strict();

export default QueueUpdateManyWithWhereWithoutUserInputSchema;
