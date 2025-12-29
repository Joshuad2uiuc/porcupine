import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemWhereUniqueInputSchema } from '../inputTypeSchemas/ListItemWhereUniqueInputSchema'
import { ListItemCreateInputSchema } from '../inputTypeSchemas/ListItemCreateInputSchema'
import { ListItemUncheckedCreateInputSchema } from '../inputTypeSchemas/ListItemUncheckedCreateInputSchema'
import { ListItemUpdateInputSchema } from '../inputTypeSchemas/ListItemUpdateInputSchema'
import { ListItemUncheckedUpdateInputSchema } from '../inputTypeSchemas/ListItemUncheckedUpdateInputSchema'

export const ListItemUpsertArgsSchema: z.ZodType<Omit<Prisma.ListItemUpsertArgs, "select" | "include">> = z.object({
  where: ListItemWhereUniqueInputSchema, 
  create: z.union([ ListItemCreateInputSchema, ListItemUncheckedCreateInputSchema ]),
  update: z.union([ ListItemUpdateInputSchema, ListItemUncheckedUpdateInputSchema ]),
}).strict();

export default ListItemUpsertArgsSchema;
