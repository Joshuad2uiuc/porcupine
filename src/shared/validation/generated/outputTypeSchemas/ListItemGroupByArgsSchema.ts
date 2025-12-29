import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemWhereInputSchema } from '../inputTypeSchemas/ListItemWhereInputSchema'
import { ListItemOrderByWithAggregationInputSchema } from '../inputTypeSchemas/ListItemOrderByWithAggregationInputSchema'
import { ListItemScalarFieldEnumSchema } from '../inputTypeSchemas/ListItemScalarFieldEnumSchema'
import { ListItemScalarWhereWithAggregatesInputSchema } from '../inputTypeSchemas/ListItemScalarWhereWithAggregatesInputSchema'

export const ListItemGroupByArgsSchema: z.ZodType<Prisma.ListItemGroupByArgs> = z.object({
  where: ListItemWhereInputSchema.optional(), 
  orderBy: z.union([ ListItemOrderByWithAggregationInputSchema.array(), ListItemOrderByWithAggregationInputSchema ]).optional(),
  by: ListItemScalarFieldEnumSchema.array(), 
  having: ListItemScalarWhereWithAggregatesInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default ListItemGroupByArgsSchema;
