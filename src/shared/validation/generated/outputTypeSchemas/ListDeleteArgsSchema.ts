import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListWhereUniqueInputSchema } from '../inputTypeSchemas/ListWhereUniqueInputSchema'

export const ListDeleteArgsSchema: z.ZodType<Omit<Prisma.ListDeleteArgs, "select" | "include">> = z.object({
  where: ListWhereUniqueInputSchema, 
}).strict();

export default ListDeleteArgsSchema;
