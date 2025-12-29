import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemWhereInputSchema } from '../inputTypeSchemas/QueueItemWhereInputSchema'
import { QueueItemOrderByWithRelationInputSchema } from '../inputTypeSchemas/QueueItemOrderByWithRelationInputSchema'
import { QueueItemWhereUniqueInputSchema } from '../inputTypeSchemas/QueueItemWhereUniqueInputSchema'

export const QueueItemAggregateArgsSchema: z.ZodType<Prisma.QueueItemAggregateArgs> = z.object({
  where: QueueItemWhereInputSchema.optional(), 
  orderBy: z.union([ QueueItemOrderByWithRelationInputSchema.array(), QueueItemOrderByWithRelationInputSchema ]).optional(),
  cursor: QueueItemWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default QueueItemAggregateArgsSchema;
