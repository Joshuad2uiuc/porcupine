import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListWhereUniqueInputSchema } from '../inputTypeSchemas/ListWhereUniqueInputSchema'

export const ListFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.ListFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: ListWhereUniqueInputSchema, 
}).strict();

export default ListFindUniqueOrThrowArgsSchema;
