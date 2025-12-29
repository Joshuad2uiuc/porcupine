import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorWhereInputSchema } from '../inputTypeSchemas/AuthorWhereInputSchema'
import { AuthorOrderByWithRelationInputSchema } from '../inputTypeSchemas/AuthorOrderByWithRelationInputSchema'
import { AuthorWhereUniqueInputSchema } from '../inputTypeSchemas/AuthorWhereUniqueInputSchema'

export const AuthorAggregateArgsSchema: z.ZodType<Prisma.AuthorAggregateArgs> = z.object({
  where: AuthorWhereInputSchema.optional(), 
  orderBy: z.union([ AuthorOrderByWithRelationInputSchema.array(), AuthorOrderByWithRelationInputSchema ]).optional(),
  cursor: AuthorWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default AuthorAggregateArgsSchema;
