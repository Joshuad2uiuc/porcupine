import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueCreateWithoutItemsInputSchema } from './QueueCreateWithoutItemsInputSchema';
import { QueueUncheckedCreateWithoutItemsInputSchema } from './QueueUncheckedCreateWithoutItemsInputSchema';
import { QueueCreateOrConnectWithoutItemsInputSchema } from './QueueCreateOrConnectWithoutItemsInputSchema';
import { QueueUpsertWithoutItemsInputSchema } from './QueueUpsertWithoutItemsInputSchema';
import { QueueWhereUniqueInputSchema } from './QueueWhereUniqueInputSchema';
import { QueueUpdateToOneWithWhereWithoutItemsInputSchema } from './QueueUpdateToOneWithWhereWithoutItemsInputSchema';
import { QueueUpdateWithoutItemsInputSchema } from './QueueUpdateWithoutItemsInputSchema';
import { QueueUncheckedUpdateWithoutItemsInputSchema } from './QueueUncheckedUpdateWithoutItemsInputSchema';

export const QueueUpdateOneRequiredWithoutItemsNestedInputSchema: z.ZodType<Prisma.QueueUpdateOneRequiredWithoutItemsNestedInput> = z.object({
  create: z.union([ z.lazy(() => QueueCreateWithoutItemsInputSchema), z.lazy(() => QueueUncheckedCreateWithoutItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => QueueCreateOrConnectWithoutItemsInputSchema).optional(),
  upsert: z.lazy(() => QueueUpsertWithoutItemsInputSchema).optional(),
  connect: z.lazy(() => QueueWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => QueueUpdateToOneWithWhereWithoutItemsInputSchema), z.lazy(() => QueueUpdateWithoutItemsInputSchema), z.lazy(() => QueueUncheckedUpdateWithoutItemsInputSchema) ]).optional(),
}).strict();

export default QueueUpdateOneRequiredWithoutItemsNestedInputSchema;
