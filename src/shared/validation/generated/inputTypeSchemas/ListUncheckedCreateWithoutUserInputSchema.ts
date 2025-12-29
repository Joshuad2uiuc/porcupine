import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemUncheckedCreateNestedManyWithoutListInputSchema } from './ListItemUncheckedCreateNestedManyWithoutListInputSchema';

export const ListUncheckedCreateWithoutUserInputSchema: z.ZodType<Prisma.ListUncheckedCreateWithoutUserInput> = z.object({
  id: z.string().optional(),
  name: z.string(),
  isPublic: z.boolean().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  items: z.lazy(() => ListItemUncheckedCreateNestedManyWithoutListInputSchema).optional(),
}).strict();

export default ListUncheckedCreateWithoutUserInputSchema;
