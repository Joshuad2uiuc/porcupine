import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueWhereInputSchema } from '../inputTypeSchemas/QueueWhereInputSchema'

export const QueueDeleteManyArgsSchema: z.ZodType<Prisma.QueueDeleteManyArgs> = z.object({
  where: QueueWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default QueueDeleteManyArgsSchema;
