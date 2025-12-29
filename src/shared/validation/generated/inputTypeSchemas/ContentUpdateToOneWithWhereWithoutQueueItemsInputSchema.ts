import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { ContentUpdateWithoutQueueItemsInputSchema } from './ContentUpdateWithoutQueueItemsInputSchema';
import { ContentUncheckedUpdateWithoutQueueItemsInputSchema } from './ContentUncheckedUpdateWithoutQueueItemsInputSchema';

export const ContentUpdateToOneWithWhereWithoutQueueItemsInputSchema: z.ZodType<Prisma.ContentUpdateToOneWithWhereWithoutQueueItemsInput> = z.object({
  where: z.lazy(() => ContentWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ContentUpdateWithoutQueueItemsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutQueueItemsInputSchema) ]),
}).strict();

export default ContentUpdateToOneWithWhereWithoutQueueItemsInputSchema;
