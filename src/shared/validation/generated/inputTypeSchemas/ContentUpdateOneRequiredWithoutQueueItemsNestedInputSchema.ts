import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutQueueItemsInputSchema } from './ContentCreateWithoutQueueItemsInputSchema';
import { ContentUncheckedCreateWithoutQueueItemsInputSchema } from './ContentUncheckedCreateWithoutQueueItemsInputSchema';
import { ContentCreateOrConnectWithoutQueueItemsInputSchema } from './ContentCreateOrConnectWithoutQueueItemsInputSchema';
import { ContentUpsertWithoutQueueItemsInputSchema } from './ContentUpsertWithoutQueueItemsInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateToOneWithWhereWithoutQueueItemsInputSchema } from './ContentUpdateToOneWithWhereWithoutQueueItemsInputSchema';
import { ContentUpdateWithoutQueueItemsInputSchema } from './ContentUpdateWithoutQueueItemsInputSchema';
import { ContentUncheckedUpdateWithoutQueueItemsInputSchema } from './ContentUncheckedUpdateWithoutQueueItemsInputSchema';

export const ContentUpdateOneRequiredWithoutQueueItemsNestedInputSchema: z.ZodType<Prisma.ContentUpdateOneRequiredWithoutQueueItemsNestedInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutQueueItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutQueueItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutQueueItemsInputSchema).optional(),
  upsert: z.lazy(() => ContentUpsertWithoutQueueItemsInputSchema).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ContentUpdateToOneWithWhereWithoutQueueItemsInputSchema), z.lazy(() => ContentUpdateWithoutQueueItemsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutQueueItemsInputSchema) ]).optional(),
}).strict();

export default ContentUpdateOneRequiredWithoutQueueItemsNestedInputSchema;
