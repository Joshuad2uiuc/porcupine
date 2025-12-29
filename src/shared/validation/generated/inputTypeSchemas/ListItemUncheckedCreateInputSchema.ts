import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const ListItemUncheckedCreateInputSchema: z.ZodType<Prisma.ListItemUncheckedCreateInput> = z.object({
  id: z.number().optional(),
  listId: z.string(),
  contentId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date().optional(),
}).strict();

export default ListItemUncheckedCreateInputSchema;
