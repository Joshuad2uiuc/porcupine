import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { DomainUpdateOneRequiredWithoutAliasesNestedInputSchema } from './DomainUpdateOneRequiredWithoutAliasesNestedInputSchema';

export const DomainAliasUpdateInputSchema: z.ZodType<Prisma.DomainAliasUpdateInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  alias: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  domain: z.lazy(() => DomainUpdateOneRequiredWithoutAliasesNestedInputSchema).optional(),
}).strict();

export default DomainAliasUpdateInputSchema;
