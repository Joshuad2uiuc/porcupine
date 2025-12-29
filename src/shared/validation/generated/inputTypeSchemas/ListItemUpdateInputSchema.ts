import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { ContentUpdateOneRequiredWithoutListItemsNestedInputSchema } from './ContentUpdateOneRequiredWithoutListItemsNestedInputSchema';
import { ListUpdateOneRequiredWithoutItemsNestedInputSchema } from './ListUpdateOneRequiredWithoutItemsNestedInputSchema';

export const ListItemUpdateInputSchema: z.ZodType<Prisma.ListItemUpdateInput> = z.object({
  position: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  content: z.lazy(() => ContentUpdateOneRequiredWithoutListItemsNestedInputSchema).optional(),
  list: z.lazy(() => ListUpdateOneRequiredWithoutItemsNestedInputSchema).optional(),
}).strict();

export default ListItemUpdateInputSchema;
