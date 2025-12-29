import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentUpdateWithoutQueueItemsInputSchema } from './ContentUpdateWithoutQueueItemsInputSchema';
import { ContentUncheckedUpdateWithoutQueueItemsInputSchema } from './ContentUncheckedUpdateWithoutQueueItemsInputSchema';
import { ContentCreateWithoutQueueItemsInputSchema } from './ContentCreateWithoutQueueItemsInputSchema';
import { ContentUncheckedCreateWithoutQueueItemsInputSchema } from './ContentUncheckedCreateWithoutQueueItemsInputSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';

export const ContentUpsertWithoutQueueItemsInputSchema: z.ZodType<Prisma.ContentUpsertWithoutQueueItemsInput> = z.object({
  update: z.union([ z.lazy(() => ContentUpdateWithoutQueueItemsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutQueueItemsInputSchema) ]),
  create: z.union([ z.lazy(() => ContentCreateWithoutQueueItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutQueueItemsInputSchema) ]),
  where: z.lazy(() => ContentWhereInputSchema).optional(),
}).strict();

export default ContentUpsertWithoutQueueItemsInputSchema;
