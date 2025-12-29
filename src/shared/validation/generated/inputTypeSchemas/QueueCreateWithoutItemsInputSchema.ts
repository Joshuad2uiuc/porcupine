import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateNestedOneWithoutQueuesInputSchema } from './UserCreateNestedOneWithoutQueuesInputSchema';

export const QueueCreateWithoutItemsInputSchema: z.ZodType<Prisma.QueueCreateWithoutItemsInput> = z.object({
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  user: z.lazy(() => UserCreateNestedOneWithoutQueuesInputSchema),
}).strict();

export default QueueCreateWithoutItemsInputSchema;
