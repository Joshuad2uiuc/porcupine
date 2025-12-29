import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemWhereInputSchema } from '../inputTypeSchemas/QueueItemWhereInputSchema'
import { QueueItemOrderByWithAggregationInputSchema } from '../inputTypeSchemas/QueueItemOrderByWithAggregationInputSchema'
import { QueueItemScalarFieldEnumSchema } from '../inputTypeSchemas/QueueItemScalarFieldEnumSchema'
import { QueueItemScalarWhereWithAggregatesInputSchema } from '../inputTypeSchemas/QueueItemScalarWhereWithAggregatesInputSchema'

export const QueueItemGroupByArgsSchema: z.ZodType<Prisma.QueueItemGroupByArgs> = z.object({
  where: QueueItemWhereInputSchema.optional(), 
  orderBy: z.union([ QueueItemOrderByWithAggregationInputSchema.array(), QueueItemOrderByWithAggregationInputSchema ]).optional(),
  by: QueueItemScalarFieldEnumSchema.array(), 
  having: QueueItemScalarWhereWithAggregatesInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default QueueItemGroupByArgsSchema;
