import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusWhereInputSchema } from '../inputTypeSchemas/UserContentStatusWhereInputSchema'
import { UserContentStatusOrderByWithRelationInputSchema } from '../inputTypeSchemas/UserContentStatusOrderByWithRelationInputSchema'
import { UserContentStatusWhereUniqueInputSchema } from '../inputTypeSchemas/UserContentStatusWhereUniqueInputSchema'

export const UserContentStatusAggregateArgsSchema: z.ZodType<Prisma.UserContentStatusAggregateArgs> = z.object({
  where: UserContentStatusWhereInputSchema.optional(), 
  orderBy: z.union([ UserContentStatusOrderByWithRelationInputSchema.array(), UserContentStatusOrderByWithRelationInputSchema ]).optional(),
  cursor: UserContentStatusWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default UserContentStatusAggregateArgsSchema;
