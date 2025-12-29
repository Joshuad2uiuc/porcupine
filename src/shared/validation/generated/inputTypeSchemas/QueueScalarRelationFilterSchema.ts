import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueWhereInputSchema } from './QueueWhereInputSchema';

export const QueueScalarRelationFilterSchema: z.ZodType<Prisma.QueueScalarRelationFilter> = z.object({
  is: z.lazy(() => QueueWhereInputSchema).optional(),
  isNot: z.lazy(() => QueueWhereInputSchema).optional(),
}).strict();

export default QueueScalarRelationFilterSchema;
