import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentCreateWithoutQueueItemsInputSchema } from './ContentCreateWithoutQueueItemsInputSchema';
import { ContentUncheckedCreateWithoutQueueItemsInputSchema } from './ContentUncheckedCreateWithoutQueueItemsInputSchema';

export const ContentCreateOrConnectWithoutQueueItemsInputSchema: z.ZodType<Prisma.ContentCreateOrConnectWithoutQueueItemsInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ContentCreateWithoutQueueItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutQueueItemsInputSchema) ]),
}).strict();

export default ContentCreateOrConnectWithoutQueueItemsInputSchema;
