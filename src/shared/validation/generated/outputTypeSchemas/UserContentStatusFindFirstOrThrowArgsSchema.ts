import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusWhereInputSchema } from '../inputTypeSchemas/UserContentStatusWhereInputSchema'
import { UserContentStatusOrderByWithRelationInputSchema } from '../inputTypeSchemas/UserContentStatusOrderByWithRelationInputSchema'
import { UserContentStatusWhereUniqueInputSchema } from '../inputTypeSchemas/UserContentStatusWhereUniqueInputSchema'
import { UserContentStatusScalarFieldEnumSchema } from '../inputTypeSchemas/UserContentStatusScalarFieldEnumSchema'

export const UserContentStatusFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.UserContentStatusFindFirstOrThrowArgs, "select" | "include">> = z.object({
  where: UserContentStatusWhereInputSchema.optional(), 
  orderBy: z.union([ UserContentStatusOrderByWithRelationInputSchema.array(), UserContentStatusOrderByWithRelationInputSchema ]).optional(),
  cursor: UserContentStatusWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ UserContentStatusScalarFieldEnumSchema, UserContentStatusScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default UserContentStatusFindFirstOrThrowArgsSchema;
