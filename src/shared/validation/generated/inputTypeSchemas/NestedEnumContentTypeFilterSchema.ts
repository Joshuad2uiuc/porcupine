import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentTypeSchema } from './ContentTypeSchema';

export const NestedEnumContentTypeFilterSchema: z.ZodType<Prisma.NestedEnumContentTypeFilter> = z.object({
  equals: z.lazy(() => ContentTypeSchema).optional(),
  in: z.lazy(() => ContentTypeSchema).array().optional(),
  notIn: z.lazy(() => ContentTypeSchema).array().optional(),
  not: z.union([ z.lazy(() => ContentTypeSchema), z.lazy(() => NestedEnumContentTypeFilterSchema) ]).optional(),
}).strict();

export default NestedEnumContentTypeFilterSchema;
