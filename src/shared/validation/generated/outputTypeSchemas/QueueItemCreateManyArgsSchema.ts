import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemCreateManyInputSchema } from '../inputTypeSchemas/QueueItemCreateManyInputSchema'

export const QueueItemCreateManyArgsSchema: z.ZodType<Prisma.QueueItemCreateManyArgs> = z.object({
  data: z.union([ QueueItemCreateManyInputSchema, QueueItemCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default QueueItemCreateManyArgsSchema;
