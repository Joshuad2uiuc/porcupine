import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorWhereInputSchema } from '../inputTypeSchemas/AuthorWhereInputSchema'
import { AuthorOrderByWithRelationInputSchema } from '../inputTypeSchemas/AuthorOrderByWithRelationInputSchema'
import { AuthorWhereUniqueInputSchema } from '../inputTypeSchemas/AuthorWhereUniqueInputSchema'
import { AuthorScalarFieldEnumSchema } from '../inputTypeSchemas/AuthorScalarFieldEnumSchema'

export const AuthorFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.AuthorFindFirstOrThrowArgs, "select" | "include">> = z.object({
  where: AuthorWhereInputSchema.optional(), 
  orderBy: z.union([ AuthorOrderByWithRelationInputSchema.array(), AuthorOrderByWithRelationInputSchema ]).optional(),
  cursor: AuthorWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AuthorScalarFieldEnumSchema, AuthorScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default AuthorFindFirstOrThrowArgsSchema;
