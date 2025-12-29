import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemWhereUniqueInputSchema } from './QueueItemWhereUniqueInputSchema';
import { QueueItemUpdateWithoutContentInputSchema } from './QueueItemUpdateWithoutContentInputSchema';
import { QueueItemUncheckedUpdateWithoutContentInputSchema } from './QueueItemUncheckedUpdateWithoutContentInputSchema';
import { QueueItemCreateWithoutContentInputSchema } from './QueueItemCreateWithoutContentInputSchema';
import { QueueItemUncheckedCreateWithoutContentInputSchema } from './QueueItemUncheckedCreateWithoutContentInputSchema';

export const QueueItemUpsertWithWhereUniqueWithoutContentInputSchema: z.ZodType<Prisma.QueueItemUpsertWithWhereUniqueWithoutContentInput> = z.object({
  where: z.lazy(() => QueueItemWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => QueueItemUpdateWithoutContentInputSchema), z.lazy(() => QueueItemUncheckedUpdateWithoutContentInputSchema) ]),
  create: z.union([ z.lazy(() => QueueItemCreateWithoutContentInputSchema), z.lazy(() => QueueItemUncheckedCreateWithoutContentInputSchema) ]),
}).strict();

export default QueueItemUpsertWithWhereUniqueWithoutContentInputSchema;
