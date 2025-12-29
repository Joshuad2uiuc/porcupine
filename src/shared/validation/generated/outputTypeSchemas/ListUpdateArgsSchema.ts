import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListUpdateInputSchema } from '../inputTypeSchemas/ListUpdateInputSchema'
import { ListUncheckedUpdateInputSchema } from '../inputTypeSchemas/ListUncheckedUpdateInputSchema'
import { ListWhereUniqueInputSchema } from '../inputTypeSchemas/ListWhereUniqueInputSchema'

export const ListUpdateArgsSchema: z.ZodType<Omit<Prisma.ListUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ ListUpdateInputSchema, ListUncheckedUpdateInputSchema ]),
  where: ListWhereUniqueInputSchema, 
}).strict();

export default ListUpdateArgsSchema;
