import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { ContentUpdateOneRequiredWithoutLibraryItemsNestedInputSchema } from './ContentUpdateOneRequiredWithoutLibraryItemsNestedInputSchema';

export const LibraryItemUpdateWithoutUserInputSchema: z.ZodType<Prisma.LibraryItemUpdateWithoutUserInput> = z.object({
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  content: z.lazy(() => ContentUpdateOneRequiredWithoutLibraryItemsNestedInputSchema).optional(),
}).strict();

export default LibraryItemUpdateWithoutUserInputSchema;
