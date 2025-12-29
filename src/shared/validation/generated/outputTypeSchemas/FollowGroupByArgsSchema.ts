import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowWhereInputSchema } from '../inputTypeSchemas/FollowWhereInputSchema'
import { FollowOrderByWithAggregationInputSchema } from '../inputTypeSchemas/FollowOrderByWithAggregationInputSchema'
import { FollowScalarFieldEnumSchema } from '../inputTypeSchemas/FollowScalarFieldEnumSchema'
import { FollowScalarWhereWithAggregatesInputSchema } from '../inputTypeSchemas/FollowScalarWhereWithAggregatesInputSchema'

export const FollowGroupByArgsSchema: z.ZodType<Prisma.FollowGroupByArgs> = z.object({
  where: FollowWhereInputSchema.optional(), 
  orderBy: z.union([ FollowOrderByWithAggregationInputSchema.array(), FollowOrderByWithAggregationInputSchema ]).optional(),
  by: FollowScalarFieldEnumSchema.array(), 
  having: FollowScalarWhereWithAggregatesInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default FollowGroupByArgsSchema;
