import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemWhereUniqueInputSchema } from './QueueItemWhereUniqueInputSchema';
import { QueueItemUpdateWithoutContentInputSchema } from './QueueItemUpdateWithoutContentInputSchema';
import { QueueItemUncheckedUpdateWithoutContentInputSchema } from './QueueItemUncheckedUpdateWithoutContentInputSchema';

export const QueueItemUpdateWithWhereUniqueWithoutContentInputSchema: z.ZodType<Prisma.QueueItemUpdateWithWhereUniqueWithoutContentInput> = z.object({
  where: z.lazy(() => QueueItemWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => QueueItemUpdateWithoutContentInputSchema), z.lazy(() => QueueItemUncheckedUpdateWithoutContentInputSchema) ]),
}).strict();

export default QueueItemUpdateWithWhereUniqueWithoutContentInputSchema;
