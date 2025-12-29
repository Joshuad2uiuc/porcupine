import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueCreateManyInputSchema } from '../inputTypeSchemas/QueueCreateManyInputSchema'

export const QueueCreateManyArgsSchema: z.ZodType<Prisma.QueueCreateManyArgs> = z.object({
  data: z.union([ QueueCreateManyInputSchema, QueueCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default QueueCreateManyArgsSchema;
