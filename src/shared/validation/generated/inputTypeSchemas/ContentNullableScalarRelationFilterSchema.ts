import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';

export const ContentNullableScalarRelationFilterSchema: z.ZodType<Prisma.ContentNullableScalarRelationFilter> = z.object({
  is: z.lazy(() => ContentWhereInputSchema).optional().nullable(),
  isNot: z.lazy(() => ContentWhereInputSchema).optional().nullable(),
}).strict();

export default ContentNullableScalarRelationFilterSchema;
