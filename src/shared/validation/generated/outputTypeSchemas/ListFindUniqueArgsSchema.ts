import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListWhereUniqueInputSchema } from '../inputTypeSchemas/ListWhereUniqueInputSchema'

export const ListFindUniqueArgsSchema: z.ZodType<Omit<Prisma.ListFindUniqueArgs, "select" | "include">> = z.object({
  where: ListWhereUniqueInputSchema, 
}).strict();

export default ListFindUniqueArgsSchema;
