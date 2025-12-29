import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueItemUncheckedCreateNestedManyWithoutQueueInputSchema } from './QueueItemUncheckedCreateNestedManyWithoutQueueInputSchema';

export const QueueUncheckedCreateWithoutUserInputSchema: z.ZodType<Prisma.QueueUncheckedCreateWithoutUserInput> = z.object({
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  items: z.lazy(() => QueueItemUncheckedCreateNestedManyWithoutQueueInputSchema).optional(),
}).strict();

export default QueueUncheckedCreateWithoutUserInputSchema;
