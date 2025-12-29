import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutQueueItemsInputSchema } from './ContentCreateWithoutQueueItemsInputSchema';
import { ContentUncheckedCreateWithoutQueueItemsInputSchema } from './ContentUncheckedCreateWithoutQueueItemsInputSchema';
import { ContentCreateOrConnectWithoutQueueItemsInputSchema } from './ContentCreateOrConnectWithoutQueueItemsInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';

export const ContentCreateNestedOneWithoutQueueItemsInputSchema: z.ZodType<Prisma.ContentCreateNestedOneWithoutQueueItemsInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutQueueItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutQueueItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutQueueItemsInputSchema).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
}).strict();

export default ContentCreateNestedOneWithoutQueueItemsInputSchema;
