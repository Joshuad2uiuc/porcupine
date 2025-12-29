import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const ListItemSumOrderByAggregateInputSchema: z.ZodType<Prisma.ListItemSumOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default ListItemSumOrderByAggregateInputSchema;
