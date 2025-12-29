import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { QueueWhereInputSchema } from './QueueWhereInputSchema';

export const QueueListRelationFilterSchema: z.ZodType<Prisma.QueueListRelationFilter> = z.object({
  every: z.lazy(() => QueueWhereInputSchema).optional(),
  some: z.lazy(() => QueueWhereInputSchema).optional(),
  none: z.lazy(() => QueueWhereInputSchema).optional(),
}).strict();

export default QueueListRelationFilterSchema;
