import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const ListItemUncheckedCreateWithoutListInputSchema: z.ZodType<Prisma.ListItemUncheckedCreateWithoutListInput> = z.object({
  id: z.number().optional(),
  contentId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date().optional(),
}).strict();

export default ListItemUncheckedCreateWithoutListInputSchema;
