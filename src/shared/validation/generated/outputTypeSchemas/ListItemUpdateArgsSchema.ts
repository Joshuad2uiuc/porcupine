import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemUpdateInputSchema } from '../inputTypeSchemas/ListItemUpdateInputSchema'
import { ListItemUncheckedUpdateInputSchema } from '../inputTypeSchemas/ListItemUncheckedUpdateInputSchema'
import { ListItemWhereUniqueInputSchema } from '../inputTypeSchemas/ListItemWhereUniqueInputSchema'

export const ListItemUpdateArgsSchema: z.ZodType<Omit<Prisma.ListItemUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ ListItemUpdateInputSchema, ListItemUncheckedUpdateInputSchema ]),
  where: ListItemWhereUniqueInputSchema, 
}).strict();

export default ListItemUpdateArgsSchema;
