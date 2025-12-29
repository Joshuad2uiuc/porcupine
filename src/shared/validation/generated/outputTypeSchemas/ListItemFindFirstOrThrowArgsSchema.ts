import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemWhereInputSchema } from '../inputTypeSchemas/ListItemWhereInputSchema'
import { ListItemOrderByWithRelationInputSchema } from '../inputTypeSchemas/ListItemOrderByWithRelationInputSchema'
import { ListItemWhereUniqueInputSchema } from '../inputTypeSchemas/ListItemWhereUniqueInputSchema'
import { ListItemScalarFieldEnumSchema } from '../inputTypeSchemas/ListItemScalarFieldEnumSchema'

export const ListItemFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.ListItemFindFirstOrThrowArgs, "select" | "include">> = z.object({
  where: ListItemWhereInputSchema.optional(), 
  orderBy: z.union([ ListItemOrderByWithRelationInputSchema.array(), ListItemOrderByWithRelationInputSchema ]).optional(),
  cursor: ListItemWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ListItemScalarFieldEnumSchema, ListItemScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default ListItemFindFirstOrThrowArgsSchema;
