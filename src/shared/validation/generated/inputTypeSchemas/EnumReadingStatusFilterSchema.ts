import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ReadingStatusSchema } from './ReadingStatusSchema';
import { NestedEnumReadingStatusFilterSchema } from './NestedEnumReadingStatusFilterSchema';

export const EnumReadingStatusFilterSchema: z.ZodType<Prisma.EnumReadingStatusFilter> = z.object({
  equals: z.lazy(() => ReadingStatusSchema).optional(),
  in: z.lazy(() => ReadingStatusSchema).array().optional(),
  notIn: z.lazy(() => ReadingStatusSchema).array().optional(),
  not: z.union([ z.lazy(() => ReadingStatusSchema), z.lazy(() => NestedEnumReadingStatusFilterSchema) ]).optional(),
}).strict();

export default EnumReadingStatusFilterSchema;
