import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemScalarWhereInputSchema } from './QueueItemScalarWhereInputSchema';
import { QueueItemUpdateManyMutationInputSchema } from './QueueItemUpdateManyMutationInputSchema';
import { QueueItemUncheckedUpdateManyWithoutContentInputSchema } from './QueueItemUncheckedUpdateManyWithoutContentInputSchema';

export const QueueItemUpdateManyWithWhereWithoutContentInputSchema: z.ZodType<Prisma.QueueItemUpdateManyWithWhereWithoutContentInput> = z.object({
  where: z.lazy(() => QueueItemScalarWhereInputSchema),
  data: z.union([ z.lazy(() => QueueItemUpdateManyMutationInputSchema), z.lazy(() => QueueItemUncheckedUpdateManyWithoutContentInputSchema) ]),
}).strict();

export default QueueItemUpdateManyWithWhereWithoutContentInputSchema;
