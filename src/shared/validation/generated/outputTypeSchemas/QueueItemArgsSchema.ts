import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemSelectSchema } from '../inputTypeSchemas/QueueItemSelectSchema';
import { QueueItemIncludeSchema } from '../inputTypeSchemas/QueueItemIncludeSchema';

export const QueueItemArgsSchema: z.ZodType<Prisma.QueueItemDefaultArgs> = z.object({
  select: z.lazy(() => QueueItemSelectSchema).optional(),
  include: z.lazy(() => QueueItemIncludeSchema).optional(),
}).strict();

export default QueueItemArgsSchema;
