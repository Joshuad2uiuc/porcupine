import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { SortOrderSchema } from './SortOrderSchema';
import { ContentOrderByWithRelationInputSchema } from './ContentOrderByWithRelationInputSchema';
import { QueueOrderByWithRelationInputSchema } from './QueueOrderByWithRelationInputSchema';

export const QueueItemOrderByWithRelationInputSchema: z.ZodType<Prisma.QueueItemOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  queueId: z.lazy(() => SortOrderSchema).optional(),
  contentId: z.lazy(() => SortOrderSchema).optional(),
  position: z.lazy(() => SortOrderSchema).optional(),
  addedAt: z.lazy(() => SortOrderSchema).optional(),
  content: z.lazy(() => ContentOrderByWithRelationInputSchema).optional(),
  queue: z.lazy(() => QueueOrderByWithRelationInputSchema).optional(),
}).strict();

export default QueueItemOrderByWithRelationInputSchema;
