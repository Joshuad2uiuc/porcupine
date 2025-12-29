import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentTypeSchema } from './ContentTypeSchema';
import { NestedEnumContentTypeWithAggregatesFilterSchema } from './NestedEnumContentTypeWithAggregatesFilterSchema';
import { NestedIntFilterSchema } from './NestedIntFilterSchema';
import { NestedEnumContentTypeFilterSchema } from './NestedEnumContentTypeFilterSchema';

export const EnumContentTypeWithAggregatesFilterSchema: z.ZodType<Prisma.EnumContentTypeWithAggregatesFilter> = z.object({
  equals: z.lazy(() => ContentTypeSchema).optional(),
  in: z.lazy(() => ContentTypeSchema).array().optional(),
  notIn: z.lazy(() => ContentTypeSchema).array().optional(),
  not: z.union([ z.lazy(() => ContentTypeSchema), z.lazy(() => NestedEnumContentTypeWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumContentTypeFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumContentTypeFilterSchema).optional(),
}).strict();

export default EnumContentTypeWithAggregatesFilterSchema;
