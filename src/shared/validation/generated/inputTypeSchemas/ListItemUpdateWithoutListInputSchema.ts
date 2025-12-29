import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { ContentUpdateOneRequiredWithoutListItemsNestedInputSchema } from './ContentUpdateOneRequiredWithoutListItemsNestedInputSchema';

export const ListItemUpdateWithoutListInputSchema: z.ZodType<Prisma.ListItemUpdateWithoutListInput> = z.object({
  position: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  content: z.lazy(() => ContentUpdateOneRequiredWithoutListItemsNestedInputSchema).optional(),
}).strict();

export default ListItemUpdateWithoutListInputSchema;
