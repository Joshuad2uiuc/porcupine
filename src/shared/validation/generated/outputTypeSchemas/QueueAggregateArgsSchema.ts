import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueWhereInputSchema } from '../inputTypeSchemas/QueueWhereInputSchema'
import { QueueOrderByWithRelationInputSchema } from '../inputTypeSchemas/QueueOrderByWithRelationInputSchema'
import { QueueWhereUniqueInputSchema } from '../inputTypeSchemas/QueueWhereUniqueInputSchema'

export const QueueAggregateArgsSchema: z.ZodType<Prisma.QueueAggregateArgs> = z.object({
  where: QueueWhereInputSchema.optional(), 
  orderBy: z.union([ QueueOrderByWithRelationInputSchema.array(), QueueOrderByWithRelationInputSchema ]).optional(),
  cursor: QueueWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default QueueAggregateArgsSchema;
