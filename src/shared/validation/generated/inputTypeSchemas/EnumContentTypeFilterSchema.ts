import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentTypeSchema } from './ContentTypeSchema';
import { NestedEnumContentTypeFilterSchema } from './NestedEnumContentTypeFilterSchema';

export const EnumContentTypeFilterSchema: z.ZodType<Prisma.EnumContentTypeFilter> = z.object({
  equals: z.lazy(() => ContentTypeSchema).optional(),
  in: z.lazy(() => ContentTypeSchema).array().optional(),
  notIn: z.lazy(() => ContentTypeSchema).array().optional(),
  not: z.union([ z.lazy(() => ContentTypeSchema), z.lazy(() => NestedEnumContentTypeFilterSchema) ]).optional(),
}).strict();

export default EnumContentTypeFilterSchema;
