import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateNestedOneWithoutListsInputSchema } from './UserCreateNestedOneWithoutListsInputSchema';

export const ListCreateWithoutItemsInputSchema: z.ZodType<Prisma.ListCreateWithoutItemsInput> = z.object({
  id: z.string().optional(),
  name: z.string(),
  isPublic: z.boolean().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
  user: z.lazy(() => UserCreateNestedOneWithoutListsInputSchema),
}).strict();

export default ListCreateWithoutItemsInputSchema;
