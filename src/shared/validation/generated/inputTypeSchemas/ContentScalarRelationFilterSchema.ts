import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';

export const ContentScalarRelationFilterSchema: z.ZodType<Prisma.ContentScalarRelationFilter> = z.object({
  is: z.lazy(() => ContentWhereInputSchema).optional(),
  isNot: z.lazy(() => ContentWhereInputSchema).optional(),
}).strict();

export default ContentScalarRelationFilterSchema;
