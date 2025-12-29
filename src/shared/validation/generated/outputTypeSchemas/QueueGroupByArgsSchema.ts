import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueWhereInputSchema } from '../inputTypeSchemas/QueueWhereInputSchema'
import { QueueOrderByWithAggregationInputSchema } from '../inputTypeSchemas/QueueOrderByWithAggregationInputSchema'
import { QueueScalarFieldEnumSchema } from '../inputTypeSchemas/QueueScalarFieldEnumSchema'
import { QueueScalarWhereWithAggregatesInputSchema } from '../inputTypeSchemas/QueueScalarWhereWithAggregatesInputSchema'

export const QueueGroupByArgsSchema: z.ZodType<Prisma.QueueGroupByArgs> = z.object({
  where: QueueWhereInputSchema.optional(), 
  orderBy: z.union([ QueueOrderByWithAggregationInputSchema.array(), QueueOrderByWithAggregationInputSchema ]).optional(),
  by: QueueScalarFieldEnumSchema.array(), 
  having: QueueScalarWhereWithAggregatesInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default QueueGroupByArgsSchema;
