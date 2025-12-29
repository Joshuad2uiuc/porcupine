import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainStatusSchema } from './DomainStatusSchema';
import { NestedEnumDomainStatusWithAggregatesFilterSchema } from './NestedEnumDomainStatusWithAggregatesFilterSchema';
import { NestedIntFilterSchema } from './NestedIntFilterSchema';
import { NestedEnumDomainStatusFilterSchema } from './NestedEnumDomainStatusFilterSchema';

export const EnumDomainStatusWithAggregatesFilterSchema: z.ZodType<Prisma.EnumDomainStatusWithAggregatesFilter> = z.object({
  equals: z.lazy(() => DomainStatusSchema).optional(),
  in: z.lazy(() => DomainStatusSchema).array().optional(),
  notIn: z.lazy(() => DomainStatusSchema).array().optional(),
  not: z.union([ z.lazy(() => DomainStatusSchema), z.lazy(() => NestedEnumDomainStatusWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumDomainStatusFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumDomainStatusFilterSchema).optional(),
}).strict();

export default EnumDomainStatusWithAggregatesFilterSchema;
