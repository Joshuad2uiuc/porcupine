import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { ContentUpdateOneRequiredWithoutQueueItemsNestedInputSchema } from './ContentUpdateOneRequiredWithoutQueueItemsNestedInputSchema';

export const QueueItemUpdateWithoutQueueInputSchema: z.ZodType<Prisma.QueueItemUpdateWithoutQueueInput> = z.object({
  position: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  content: z.lazy(() => ContentUpdateOneRequiredWithoutQueueItemsNestedInputSchema).optional(),
}).strict();

export default QueueItemUpdateWithoutQueueInputSchema;
