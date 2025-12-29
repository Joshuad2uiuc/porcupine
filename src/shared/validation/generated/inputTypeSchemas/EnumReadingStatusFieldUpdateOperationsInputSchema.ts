import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ReadingStatusSchema } from './ReadingStatusSchema';

export const EnumReadingStatusFieldUpdateOperationsInputSchema: z.ZodType<Prisma.EnumReadingStatusFieldUpdateOperationsInput> = z.object({
  set: z.lazy(() => ReadingStatusSchema).optional(),
}).strict();

export default EnumReadingStatusFieldUpdateOperationsInputSchema;
