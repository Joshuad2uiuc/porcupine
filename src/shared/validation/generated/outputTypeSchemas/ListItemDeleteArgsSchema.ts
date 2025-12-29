import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemWhereUniqueInputSchema } from '../inputTypeSchemas/ListItemWhereUniqueInputSchema'

export const ListItemDeleteArgsSchema: z.ZodType<Omit<Prisma.ListItemDeleteArgs, "select" | "include">> = z.object({
  where: ListItemWhereUniqueInputSchema, 
}).strict();

export default ListItemDeleteArgsSchema;
