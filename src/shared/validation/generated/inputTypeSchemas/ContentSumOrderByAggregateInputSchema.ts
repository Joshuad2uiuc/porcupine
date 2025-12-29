import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const ContentSumOrderByAggregateInputSchema: z.ZodType<Prisma.ContentSumOrderByAggregateInput> = z.object({
  readingTime: z.lazy(() => SortOrderSchema).optional(),
  pages: z.lazy(() => SortOrderSchema).optional(),
  order: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default ContentSumOrderByAggregateInputSchema;
