import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { IntFilterSchema } from './IntFilterSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';

export const QueueItemScalarWhereInputSchema: z.ZodType<Prisma.QueueItemScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => QueueItemScalarWhereInputSchema), z.lazy(() => QueueItemScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => QueueItemScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => QueueItemScalarWhereInputSchema), z.lazy(() => QueueItemScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema), z.number() ]).optional(),
  queueId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  contentId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  position: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
}).strict();

export default QueueItemScalarWhereInputSchema;
