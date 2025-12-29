import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const UserContentStatusSumOrderByAggregateInputSchema: z.ZodType<Prisma.UserContentStatusSumOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  progress: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default UserContentStatusSumOrderByAggregateInputSchema;
