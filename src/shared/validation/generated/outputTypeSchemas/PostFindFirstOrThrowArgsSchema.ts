import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PostWhereInputSchema } from '../inputTypeSchemas/PostWhereInputSchema'
import { PostOrderByWithRelationInputSchema } from '../inputTypeSchemas/PostOrderByWithRelationInputSchema'
import { PostWhereUniqueInputSchema } from '../inputTypeSchemas/PostWhereUniqueInputSchema'
import { PostScalarFieldEnumSchema } from '../inputTypeSchemas/PostScalarFieldEnumSchema'

export const PostFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.PostFindFirstOrThrowArgs, "select" | "include">> = z.object({
  where: PostWhereInputSchema.optional(), 
  orderBy: z.union([ PostOrderByWithRelationInputSchema.array(), PostOrderByWithRelationInputSchema ]).optional(),
  cursor: PostWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ PostScalarFieldEnumSchema, PostScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default PostFindFirstOrThrowArgsSchema;
