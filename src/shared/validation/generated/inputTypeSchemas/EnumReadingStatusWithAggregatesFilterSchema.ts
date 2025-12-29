import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ReadingStatusSchema } from './ReadingStatusSchema';
import { NestedEnumReadingStatusWithAggregatesFilterSchema } from './NestedEnumReadingStatusWithAggregatesFilterSchema';
import { NestedIntFilterSchema } from './NestedIntFilterSchema';
import { NestedEnumReadingStatusFilterSchema } from './NestedEnumReadingStatusFilterSchema';

export const EnumReadingStatusWithAggregatesFilterSchema: z.ZodType<Prisma.EnumReadingStatusWithAggregatesFilter> = z.object({
  equals: z.lazy(() => ReadingStatusSchema).optional(),
  in: z.lazy(() => ReadingStatusSchema).array().optional(),
  notIn: z.lazy(() => ReadingStatusSchema).array().optional(),
  not: z.union([ z.lazy(() => ReadingStatusSchema), z.lazy(() => NestedEnumReadingStatusWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumReadingStatusFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumReadingStatusFilterSchema).optional(),
}).strict();

export default EnumReadingStatusWithAggregatesFilterSchema;
