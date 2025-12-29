import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentTypeSchema } from './ContentTypeSchema';

export const EnumContentTypeFieldUpdateOperationsInputSchema: z.ZodType<Prisma.EnumContentTypeFieldUpdateOperationsInput> = z.object({
  set: z.lazy(() => ContentTypeSchema).optional(),
}).strict();

export default EnumContentTypeFieldUpdateOperationsInputSchema;
