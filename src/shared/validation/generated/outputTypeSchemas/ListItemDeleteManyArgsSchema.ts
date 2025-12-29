import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemWhereInputSchema } from '../inputTypeSchemas/ListItemWhereInputSchema'

export const ListItemDeleteManyArgsSchema: z.ZodType<Prisma.ListItemDeleteManyArgs> = z.object({
  where: ListItemWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default ListItemDeleteManyArgsSchema;
