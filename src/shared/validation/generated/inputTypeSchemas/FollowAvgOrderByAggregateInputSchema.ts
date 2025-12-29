import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';

export const FollowAvgOrderByAggregateInputSchema: z.ZodType<Prisma.FollowAvgOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
}).strict();

export default FollowAvgOrderByAggregateInputSchema;
