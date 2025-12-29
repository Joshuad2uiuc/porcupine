import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowWhereInputSchema } from '../inputTypeSchemas/FollowWhereInputSchema'
import { FollowOrderByWithRelationInputSchema } from '../inputTypeSchemas/FollowOrderByWithRelationInputSchema'
import { FollowWhereUniqueInputSchema } from '../inputTypeSchemas/FollowWhereUniqueInputSchema'
import { FollowScalarFieldEnumSchema } from '../inputTypeSchemas/FollowScalarFieldEnumSchema'

export const FollowFindFirstArgsSchema: z.ZodType<Omit<Prisma.FollowFindFirstArgs, "select" | "include">> = z.object({
  where: FollowWhereInputSchema.optional(), 
  orderBy: z.union([ FollowOrderByWithRelationInputSchema.array(), FollowOrderByWithRelationInputSchema ]).optional(),
  cursor: FollowWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ FollowScalarFieldEnumSchema, FollowScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default FollowFindFirstArgsSchema;
