import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const LibraryItemSumOrderByAggregateInputSchema: z.ZodType<Prisma.LibraryItemSumOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default LibraryItemSumOrderByAggregateInputSchema;
