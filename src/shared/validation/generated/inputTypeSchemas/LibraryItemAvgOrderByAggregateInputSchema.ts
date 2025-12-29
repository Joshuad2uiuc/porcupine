import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const LibraryItemAvgOrderByAggregateInputSchema: z.ZodType<Prisma.LibraryItemAvgOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default LibraryItemAvgOrderByAggregateInputSchema;
