import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemWhereInputSchema } from '../inputTypeSchemas/QueueItemWhereInputSchema'

export const QueueItemDeleteManyArgsSchema: z.ZodType<Prisma.QueueItemDeleteManyArgs> = z.object({
  where: QueueItemWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default QueueItemDeleteManyArgsSchema;
