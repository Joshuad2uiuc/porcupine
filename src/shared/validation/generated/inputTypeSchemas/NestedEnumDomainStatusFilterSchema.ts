import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainStatusSchema } from './DomainStatusSchema';

export const NestedEnumDomainStatusFilterSchema: z.ZodType<Prisma.NestedEnumDomainStatusFilter> = z.object({
  equals: z.lazy(() => DomainStatusSchema).optional(),
  in: z.lazy(() => DomainStatusSchema).array().optional(),
  notIn: z.lazy(() => DomainStatusSchema).array().optional(),
  not: z.union([ z.lazy(() => DomainStatusSchema), z.lazy(() => NestedEnumDomainStatusFilterSchema) ]).optional(),
}).strict();

export default NestedEnumDomainStatusFilterSchema;
