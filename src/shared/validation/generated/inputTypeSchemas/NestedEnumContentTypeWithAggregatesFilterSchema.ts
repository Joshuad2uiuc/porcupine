import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentTypeSchema } from './ContentTypeSchema';
import { NestedIntFilterSchema } from './NestedIntFilterSchema';
import { NestedEnumContentTypeFilterSchema } from './NestedEnumContentTypeFilterSchema';

export const NestedEnumContentTypeWithAggregatesFilterSchema: z.ZodType<Prisma.NestedEnumContentTypeWithAggregatesFilter> = z.object({
  equals: z.lazy(() => ContentTypeSchema).optional(),
  in: z.lazy(() => ContentTypeSchema).array().optional(),
  notIn: z.lazy(() => ContentTypeSchema).array().optional(),
  not: z.union([ z.lazy(() => ContentTypeSchema), z.lazy(() => NestedEnumContentTypeWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumContentTypeFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumContentTypeFilterSchema).optional(),
}).strict();

export default NestedEnumContentTypeWithAggregatesFilterSchema;
