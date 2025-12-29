import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueWhereInputSchema } from './QueueWhereInputSchema';
import { QueueUpdateWithoutItemsInputSchema } from './QueueUpdateWithoutItemsInputSchema';
import { QueueUncheckedUpdateWithoutItemsInputSchema } from './QueueUncheckedUpdateWithoutItemsInputSchema';

export const QueueUpdateToOneWithWhereWithoutItemsInputSchema: z.ZodType<Prisma.QueueUpdateToOneWithWhereWithoutItemsInput> = z.object({
  where: z.lazy(() => QueueWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => QueueUpdateWithoutItemsInputSchema), z.lazy(() => QueueUncheckedUpdateWithoutItemsInputSchema) ]),
}).strict();

export default QueueUpdateToOneWithWhereWithoutItemsInputSchema;
