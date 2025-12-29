import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemCreateManyInputSchema } from '../inputTypeSchemas/ListItemCreateManyInputSchema'

export const ListItemCreateManyArgsSchema: z.ZodType<Prisma.ListItemCreateManyArgs> = z.object({
  data: z.union([ ListItemCreateManyInputSchema, ListItemCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default ListItemCreateManyArgsSchema;
