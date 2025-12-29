import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { NullableDateTimeFieldUpdateOperationsInputSchema } from './NullableDateTimeFieldUpdateOperationsInputSchema';
import { UserUpdateOneRequiredWithoutQueuesNestedInputSchema } from './UserUpdateOneRequiredWithoutQueuesNestedInputSchema';
import { QueueItemUpdateManyWithoutQueueNestedInputSchema } from './QueueItemUpdateManyWithoutQueueNestedInputSchema';

export const QueueUpdateInputSchema: z.ZodType<Prisma.QueueUpdateInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  deletedAt: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutQueuesNestedInputSchema).optional(),
  items: z.lazy(() => QueueItemUpdateManyWithoutQueueNestedInputSchema).optional(),
}).strict();

export default QueueUpdateInputSchema;
