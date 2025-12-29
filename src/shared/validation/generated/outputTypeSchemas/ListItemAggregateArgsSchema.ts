import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemWhereInputSchema } from '../inputTypeSchemas/ListItemWhereInputSchema'
import { ListItemOrderByWithRelationInputSchema } from '../inputTypeSchemas/ListItemOrderByWithRelationInputSchema'
import { ListItemWhereUniqueInputSchema } from '../inputTypeSchemas/ListItemWhereUniqueInputSchema'

export const ListItemAggregateArgsSchema: z.ZodType<Prisma.ListItemAggregateArgs> = z.object({
  where: ListItemWhereInputSchema.optional(), 
  orderBy: z.union([ ListItemOrderByWithRelationInputSchema.array(), ListItemOrderByWithRelationInputSchema ]).optional(),
  cursor: ListItemWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict();

export default ListItemAggregateArgsSchema;
