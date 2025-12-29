import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateNestedOneWithoutListsInputSchema } from './UserCreateNestedOneWithoutListsInputSchema';
import { ListItemCreateNestedManyWithoutListInputSchema } from './ListItemCreateNestedManyWithoutListInputSchema';

export const ListCreateInputSchema: z.ZodType<Prisma.ListCreateInput> = z.object({
  id: z.string().optional(),
  name: z.string(),
  isPublic: z.boolean().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  user: z.lazy(() => UserCreateNestedOneWithoutListsInputSchema),
  items: z.lazy(() => ListItemCreateNestedManyWithoutListInputSchema).optional(),
}).strict();

export default ListCreateInputSchema;
