import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainTypeSchema } from './DomainTypeSchema';

export const EnumDomainTypeFieldUpdateOperationsInputSchema: z.ZodType<Prisma.EnumDomainTypeFieldUpdateOperationsInput> = z.object({
  set: z.lazy(() => DomainTypeSchema).optional(),
}).strict();

export default EnumDomainTypeFieldUpdateOperationsInputSchema;
