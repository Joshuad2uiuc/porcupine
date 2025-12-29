import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { QueueUpdateOneRequiredWithoutItemsNestedInputSchema } from './QueueUpdateOneRequiredWithoutItemsNestedInputSchema';

export const QueueItemUpdateWithoutContentInputSchema: z.ZodType<Prisma.QueueItemUpdateWithoutContentInput> = z.object({
  position: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  queue: z.lazy(() => QueueUpdateOneRequiredWithoutItemsNestedInputSchema).optional(),
}).strict();

export default QueueItemUpdateWithoutContentInputSchema;
