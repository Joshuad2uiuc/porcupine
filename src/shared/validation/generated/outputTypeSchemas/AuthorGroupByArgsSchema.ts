import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorWhereInputSchema } from '../inputTypeSchemas/AuthorWhereInputSchema'
import { AuthorOrderByWithAggregationInputSchema } from '../inputTypeSchemas/AuthorOrderByWithAggregationInputSchema'
import { AuthorScalarFieldEnumSchema } from '../inputTypeSchemas/AuthorScalarFieldEnumSchema'
import { AuthorScalarWhereWithAggregatesInputSchema } from '../inputTypeSchemas/AuthorScalarWhereWithAggregatesInputSchema'

export const AuthorGroupByArgsSchema: z.ZodType<Prisma.AuthorGroupByArgs> = z.object({
  where: AuthorWhereInputSchema.optional(), 
  orderBy: z.union([ AuthorOrderByWithAggregationInputSchema.array(), AuthorOrderByWithAggregationInputSchema ]).optional(),
  by: AuthorScalarFieldEnumSchema.array(), 
  having: AuthorScalarWhereWithAggregatesInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default AuthorGroupByArgsSchema;
