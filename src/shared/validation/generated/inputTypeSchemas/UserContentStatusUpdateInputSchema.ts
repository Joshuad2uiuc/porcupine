import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ReadingStatusSchema } from './ReadingStatusSchema';
import { EnumReadingStatusFieldUpdateOperationsInputSchema } from './EnumReadingStatusFieldUpdateOperationsInputSchema';
import { NullableIntFieldUpdateOperationsInputSchema } from './NullableIntFieldUpdateOperationsInputSchema';
import { NullableDateTimeFieldUpdateOperationsInputSchema } from './NullableDateTimeFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { ContentUpdateOneRequiredWithoutUserStatusesNestedInputSchema } from './ContentUpdateOneRequiredWithoutUserStatusesNestedInputSchema';
import { UserUpdateOneRequiredWithoutContentStatusesNestedInputSchema } from './UserUpdateOneRequiredWithoutContentStatusesNestedInputSchema';

export const UserContentStatusUpdateInputSchema: z.ZodType<Prisma.UserContentStatusUpdateInput> = z.object({
  status: z.union([ z.lazy(() => ReadingStatusSchema), z.lazy(() => EnumReadingStatusFieldUpdateOperationsInputSchema) ]).optional(),
  progress: z.union([ z.number(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  startedAt: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  completedAt: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  content: z.lazy(() => ContentUpdateOneRequiredWithoutUserStatusesNestedInputSchema).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutContentStatusesNestedInputSchema).optional(),
}).strict();

export default UserContentStatusUpdateInputSchema;
