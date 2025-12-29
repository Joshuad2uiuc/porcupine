import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemCreateInputSchema } from '../inputTypeSchemas/ListItemCreateInputSchema'
import { ListItemUncheckedCreateInputSchema } from '../inputTypeSchemas/ListItemUncheckedCreateInputSchema'

export const ListItemCreateArgsSchema: z.ZodType<Omit<Prisma.ListItemCreateArgs, "select" | "include">> = z.object({
  data: z.union([ ListItemCreateInputSchema, ListItemUncheckedCreateInputSchema ]),
}).strict();

export default ListItemCreateArgsSchema;
