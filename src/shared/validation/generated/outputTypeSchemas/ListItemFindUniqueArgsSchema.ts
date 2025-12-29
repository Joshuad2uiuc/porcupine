import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemWhereUniqueInputSchema } from '../inputTypeSchemas/ListItemWhereUniqueInputSchema'

export const ListItemFindUniqueArgsSchema: z.ZodType<Omit<Prisma.ListItemFindUniqueArgs, "select" | "include">> = z.object({
  where: ListItemWhereUniqueInputSchema, 
}).strict();

export default ListItemFindUniqueArgsSchema;
