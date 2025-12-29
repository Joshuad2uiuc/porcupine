import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserCreateNestedOneWithoutLibraryItemsInputSchema } from './UserCreateNestedOneWithoutLibraryItemsInputSchema';

export const LibraryItemCreateWithoutContentInputSchema: z.ZodType<Prisma.LibraryItemCreateWithoutContentInput> = z.object({
  addedAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutLibraryItemsInputSchema),
}).strict();

export default LibraryItemCreateWithoutContentInputSchema;
