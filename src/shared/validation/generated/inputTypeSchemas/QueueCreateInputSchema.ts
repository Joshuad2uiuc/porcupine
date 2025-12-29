import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateNestedOneWithoutQueuesInputSchema } from './UserCreateNestedOneWithoutQueuesInputSchema';
import { QueueItemCreateNestedManyWithoutQueueInputSchema } from './QueueItemCreateNestedManyWithoutQueueInputSchema';

export const QueueCreateInputSchema: z.ZodType<Prisma.QueueCreateInput> = z.object({
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  user: z.lazy(() => UserCreateNestedOneWithoutQueuesInputSchema),
  items: z.lazy(() => QueueItemCreateNestedManyWithoutQueueInputSchema).optional(),
}).strict();

export default QueueCreateInputSchema;
