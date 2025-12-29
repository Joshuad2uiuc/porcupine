import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { ContentUpdateOneRequiredWithoutLibraryItemsNestedInputSchema } from './ContentUpdateOneRequiredWithoutLibraryItemsNestedInputSchema';
import { UserUpdateOneRequiredWithoutLibraryItemsNestedInputSchema } from './UserUpdateOneRequiredWithoutLibraryItemsNestedInputSchema';

export const LibraryItemUpdateInputSchema: z.ZodType<Prisma.LibraryItemUpdateInput> = z.object({
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  content: z.lazy(() => ContentUpdateOneRequiredWithoutLibraryItemsNestedInputSchema).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutLibraryItemsNestedInputSchema).optional(),
}).strict();

export default LibraryItemUpdateInputSchema;
