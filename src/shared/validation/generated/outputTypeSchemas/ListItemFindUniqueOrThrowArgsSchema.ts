import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemWhereUniqueInputSchema } from '../inputTypeSchemas/ListItemWhereUniqueInputSchema'

export const ListItemFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.ListItemFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: ListItemWhereUniqueInputSchema, 
}).strict();

export default ListItemFindUniqueOrThrowArgsSchema;
