import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListWhereUniqueInputSchema } from '../inputTypeSchemas/ListWhereUniqueInputSchema'
import { ListCreateInputSchema } from '../inputTypeSchemas/ListCreateInputSchema'
import { ListUncheckedCreateInputSchema } from '../inputTypeSchemas/ListUncheckedCreateInputSchema'
import { ListUpdateInputSchema } from '../inputTypeSchemas/ListUpdateInputSchema'
import { ListUncheckedUpdateInputSchema } from '../inputTypeSchemas/ListUncheckedUpdateInputSchema'

export const ListUpsertArgsSchema: z.ZodType<Omit<Prisma.ListUpsertArgs, "select" | "include">> = z.object({
  where: ListWhereUniqueInputSchema, 
  create: z.union([ ListCreateInputSchema, ListUncheckedCreateInputSchema ]),
  update: z.union([ ListUpdateInputSchema, ListUncheckedUpdateInputSchema ]),
}).strict();

export default ListUpsertArgsSchema;
