import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { UserUpdateOneRequiredWithoutLibraryItemsNestedInputSchema } from './UserUpdateOneRequiredWithoutLibraryItemsNestedInputSchema';

export const LibraryItemUpdateWithoutContentInputSchema: z.ZodType<Prisma.LibraryItemUpdateWithoutContentInput> = z.object({
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutLibraryItemsNestedInputSchema).optional(),
}).strict();

export default LibraryItemUpdateWithoutContentInputSchema;
