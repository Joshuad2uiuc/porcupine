import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainStatusSchema } from './DomainStatusSchema';

export const EnumDomainStatusFieldUpdateOperationsInputSchema: z.ZodType<Prisma.EnumDomainStatusFieldUpdateOperationsInput> = z.object({
  set: z.lazy(() => DomainStatusSchema).optional(),
}).strict();

export default EnumDomainStatusFieldUpdateOperationsInputSchema;
