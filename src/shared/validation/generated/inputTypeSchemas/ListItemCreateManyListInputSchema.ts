import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const ListItemCreateManyListInputSchema: z.ZodType<Prisma.ListItemCreateManyListInput> = z.object({
  id: z.number().optional(),
  contentId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date().optional(),
}).strict();

export default ListItemCreateManyListInputSchema;
