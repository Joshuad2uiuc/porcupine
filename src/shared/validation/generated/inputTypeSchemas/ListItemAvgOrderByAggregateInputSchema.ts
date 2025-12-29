import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const ListItemAvgOrderByAggregateInputSchema: z.ZodType<Prisma.ListItemAvgOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default ListItemAvgOrderByAggregateInputSchema;
