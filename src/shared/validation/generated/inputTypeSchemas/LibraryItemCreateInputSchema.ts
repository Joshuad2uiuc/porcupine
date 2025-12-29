import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateNestedOneWithoutLibraryItemsInputSchema } from './ContentCreateNestedOneWithoutLibraryItemsInputSchema';
import { UserCreateNestedOneWithoutLibraryItemsInputSchema } from './UserCreateNestedOneWithoutLibraryItemsInputSchema';

export const LibraryItemCreateInputSchema: z.ZodType<Prisma.LibraryItemCreateInput> = z.object({
  addedAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  content: z.lazy(() => ContentCreateNestedOneWithoutLibraryItemsInputSchema),
  user: z.lazy(() => UserCreateNestedOneWithoutLibraryItemsInputSchema),
}).strict();

export default LibraryItemCreateInputSchema;
