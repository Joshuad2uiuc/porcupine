import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusWhereInputSchema } from '../inputTypeSchemas/UserContentStatusWhereInputSchema'
import { UserContentStatusOrderByWithAggregationInputSchema } from '../inputTypeSchemas/UserContentStatusOrderByWithAggregationInputSchema'
import { UserContentStatusScalarFieldEnumSchema } from '../inputTypeSchemas/UserContentStatusScalarFieldEnumSchema'
import { UserContentStatusScalarWhereWithAggregatesInputSchema } from '../inputTypeSchemas/UserContentStatusScalarWhereWithAggregatesInputSchema'

export const UserContentStatusGroupByArgsSchema: z.ZodType<Prisma.UserContentStatusGroupByArgs> = z.object({
  where: UserContentStatusWhereInputSchema.optional(), 
  orderBy: z.union([ UserContentStatusOrderByWithAggregationInputSchema.array(), UserContentStatusOrderByWithAggregationInputSchema ]).optional(),
  by: UserContentStatusScalarFieldEnumSchema.array(), 
  having: UserContentStatusScalarWhereWithAggregatesInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default UserContentStatusGroupByArgsSchema;
