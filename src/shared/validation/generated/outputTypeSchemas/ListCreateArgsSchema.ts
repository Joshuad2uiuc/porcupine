import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListCreateInputSchema } from '../inputTypeSchemas/ListCreateInputSchema'
import { ListUncheckedCreateInputSchema } from '../inputTypeSchemas/ListUncheckedCreateInputSchema'

export const ListCreateArgsSchema: z.ZodType<Omit<Prisma.ListCreateArgs, "select" | "include">> = z.object({
  data: z.union([ ListCreateInputSchema, ListUncheckedCreateInputSchema ]),
}).strict();

export default ListCreateArgsSchema;
