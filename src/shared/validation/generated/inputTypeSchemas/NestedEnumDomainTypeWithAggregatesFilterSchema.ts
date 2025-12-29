import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainTypeSchema } from './DomainTypeSchema';
import { NestedIntFilterSchema } from './NestedIntFilterSchema';
import { NestedEnumDomainTypeFilterSchema } from './NestedEnumDomainTypeFilterSchema';

export const NestedEnumDomainTypeWithAggregatesFilterSchema: z.ZodType<Prisma.NestedEnumDomainTypeWithAggregatesFilter> = z.object({
  equals: z.lazy(() => DomainTypeSchema).optional(),
  in: z.lazy(() => DomainTypeSchema).array().optional(),
  notIn: z.lazy(() => DomainTypeSchema).array().optional(),
  not: z.union([ z.lazy(() => DomainTypeSchema), z.lazy(() => NestedEnumDomainTypeWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumDomainTypeFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumDomainTypeFilterSchema).optional(),
}).strict();

export default NestedEnumDomainTypeWithAggregatesFilterSchema;
