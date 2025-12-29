import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { ListUpdateOneRequiredWithoutItemsNestedInputSchema } from './ListUpdateOneRequiredWithoutItemsNestedInputSchema';

export const ListItemUpdateWithoutContentInputSchema: z.ZodType<Prisma.ListItemUpdateWithoutContentInput> = z.object({
  position: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  list: z.lazy(() => ListUpdateOneRequiredWithoutItemsNestedInputSchema).optional(),
}).strict();

export default ListItemUpdateWithoutContentInputSchema;
