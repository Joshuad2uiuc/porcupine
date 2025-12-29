import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueSelectSchema } from '../inputTypeSchemas/QueueSelectSchema';
import { QueueIncludeSchema } from '../inputTypeSchemas/QueueIncludeSchema';

export const QueueArgsSchema: z.ZodType<Prisma.QueueDefaultArgs> = z.object({
  select: z.lazy(() => QueueSelectSchema).optional(),
  include: z.lazy(() => QueueIncludeSchema).optional(),
}).strict();

export default QueueArgsSchema;
