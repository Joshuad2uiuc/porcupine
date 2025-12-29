import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { ContentUpdateOneRequiredWithoutQueueItemsNestedInputSchema } from './ContentUpdateOneRequiredWithoutQueueItemsNestedInputSchema';
import { QueueUpdateOneRequiredWithoutItemsNestedInputSchema } from './QueueUpdateOneRequiredWithoutItemsNestedInputSchema';

export const QueueItemUpdateInputSchema: z.ZodType<Prisma.QueueItemUpdateInput> = z.object({
  position: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  content: z.lazy(() => ContentUpdateOneRequiredWithoutQueueItemsNestedInputSchema).optional(),
  queue: z.lazy(() => QueueUpdateOneRequiredWithoutItemsNestedInputSchema).optional(),
}).strict();

export default QueueItemUpdateInputSchema;
