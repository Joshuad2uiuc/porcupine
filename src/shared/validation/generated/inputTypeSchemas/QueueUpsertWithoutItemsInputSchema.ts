import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueUpdateWithoutItemsInputSchema } from './QueueUpdateWithoutItemsInputSchema';
import { QueueUncheckedUpdateWithoutItemsInputSchema } from './QueueUncheckedUpdateWithoutItemsInputSchema';
import { QueueCreateWithoutItemsInputSchema } from './QueueCreateWithoutItemsInputSchema';
import { QueueUncheckedCreateWithoutItemsInputSchema } from './QueueUncheckedCreateWithoutItemsInputSchema';
import { QueueWhereInputSchema } from './QueueWhereInputSchema';

export const QueueUpsertWithoutItemsInputSchema: z.ZodType<Prisma.QueueUpsertWithoutItemsInput> = z.object({
  update: z.union([ z.lazy(() => QueueUpdateWithoutItemsInputSchema), z.lazy(() => QueueUncheckedUpdateWithoutItemsInputSchema) ]),
  create: z.union([ z.lazy(() => QueueCreateWithoutItemsInputSchema), z.lazy(() => QueueUncheckedCreateWithoutItemsInputSchema) ]),
  where: z.lazy(() => QueueWhereInputSchema).optional(),
}).strict();

export default QueueUpsertWithoutItemsInputSchema;
