import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemUpdateManyMutationInputSchema } from '../inputTypeSchemas/ListItemUpdateManyMutationInputSchema'
import { ListItemUncheckedUpdateManyInputSchema } from '../inputTypeSchemas/ListItemUncheckedUpdateManyInputSchema'
import { ListItemWhereInputSchema } from '../inputTypeSchemas/ListItemWhereInputSchema'

export const ListItemUpdateManyArgsSchema: z.ZodType<Prisma.ListItemUpdateManyArgs> = z.object({
  data: z.union([ ListItemUpdateManyMutationInputSchema, ListItemUncheckedUpdateManyInputSchema ]),
  where: ListItemWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default ListItemUpdateManyArgsSchema;
