import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const ListItemOrderByRelationAggregateInputSchema: z.ZodType<Prisma.ListItemOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default ListItemOrderByRelationAggregateInputSchema;
