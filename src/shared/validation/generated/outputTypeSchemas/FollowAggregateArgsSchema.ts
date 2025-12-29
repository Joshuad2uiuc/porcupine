import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowWhereInputSchema } from '../inputTypeSchemas/FollowWhereInputSchema'
import { FollowOrderByWithRelationInputSchema } from '../inputTypeSchemas/FollowOrderByWithRelationInputSchema'
import { FollowWhereUniqueInputSchema } from '../inputTypeSchemas/FollowWhereUniqueInputSchema'

export const FollowAggregateArgsSchema: z.ZodType<Prisma.FollowAggregateArgs> = z.object({
  where: FollowWhereInputSchema.optional(), 
  orderBy: z.union([ FollowOrderByWithRelationInputSchema.array(), FollowOrderByWithRelationInputSchema ]).optional(),
  cursor: FollowWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default FollowAggregateArgsSchema;
