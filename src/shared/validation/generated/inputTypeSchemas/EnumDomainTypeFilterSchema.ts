import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainTypeSchema } from './DomainTypeSchema';
import { NestedEnumDomainTypeFilterSchema } from './NestedEnumDomainTypeFilterSchema';

export const EnumDomainTypeFilterSchema: z.ZodType<Prisma.EnumDomainTypeFilter> = z.object({
  equals: z.lazy(() => DomainTypeSchema).optional(),
  in: z.lazy(() => DomainTypeSchema).array().optional(),
  notIn: z.lazy(() => DomainTypeSchema).array().optional(),
  not: z.union([ z.lazy(() => DomainTypeSchema), z.lazy(() => NestedEnumDomainTypeFilterSchema) ]).optional(),
}).strict();

export default EnumDomainTypeFilterSchema;
