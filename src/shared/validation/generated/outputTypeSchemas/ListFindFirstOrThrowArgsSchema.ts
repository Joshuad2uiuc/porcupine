import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListWhereInputSchema } from '../inputTypeSchemas/ListWhereInputSchema'
import { ListOrderByWithRelationInputSchema } from '../inputTypeSchemas/ListOrderByWithRelationInputSchema'
import { ListWhereUniqueInputSchema } from '../inputTypeSchemas/ListWhereUniqueInputSchema'
import { ListScalarFieldEnumSchema } from '../inputTypeSchemas/ListScalarFieldEnumSchema'

export const ListFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.ListFindFirstOrThrowArgs, "select" | "include">> = z.object({
  where: ListWhereInputSchema.optional(), 
  orderBy: z.union([ ListOrderByWithRelationInputSchema.array(), ListOrderByWithRelationInputSchema ]).optional(),
  cursor: ListWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ListScalarFieldEnumSchema, ListScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default ListFindFirstOrThrowArgsSchema;
