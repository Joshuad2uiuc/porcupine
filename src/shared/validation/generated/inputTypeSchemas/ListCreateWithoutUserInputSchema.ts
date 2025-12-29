import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemCreateNestedManyWithoutListInputSchema } from './ListItemCreateNestedManyWithoutListInputSchema';

export const ListCreateWithoutUserInputSchema: z.ZodType<Prisma.ListCreateWithoutUserInput> = z.object({
  id: z.string().optional(),
  name: z.string(),
  isPublic: z.boolean().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  items: z.lazy(() => ListItemCreateNestedManyWithoutListInputSchema).optional(),
}).strict();

export default ListCreateWithoutUserInputSchema;
