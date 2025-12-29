import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const ListItemCreateManyContentInputSchema: z.ZodType<Prisma.ListItemCreateManyContentInput> = z.object({
  id: z.number().optional(),
  listId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date().optional(),
}).strict();

export default ListItemCreateManyContentInputSchema;
