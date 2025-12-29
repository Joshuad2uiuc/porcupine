import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const ListItemUncheckedCreateWithoutContentInputSchema: z.ZodType<Prisma.ListItemUncheckedCreateWithoutContentInput> = z.object({
  id: z.number().optional(),
  listId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date().optional(),
}).strict();

export default ListItemUncheckedCreateWithoutContentInputSchema;
