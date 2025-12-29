import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateNestedOneWithoutLibraryItemsInputSchema } from './ContentCreateNestedOneWithoutLibraryItemsInputSchema';

export const LibraryItemCreateWithoutUserInputSchema: z.ZodType<Prisma.LibraryItemCreateWithoutUserInput> = z.object({
  addedAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  content: z.lazy(() => ContentCreateNestedOneWithoutLibraryItemsInputSchema),
}).strict();

export default LibraryItemCreateWithoutUserInputSchema;
