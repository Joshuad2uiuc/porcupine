import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringWithAggregatesFilterSchema } from './StringWithAggregatesFilterSchema';
import { DateTimeWithAggregatesFilterSchema } from './DateTimeWithAggregatesFilterSchema';
import { DateTimeNullableWithAggregatesFilterSchema } from './DateTimeNullableWithAggregatesFilterSchema';

export const MagicLinkTokenScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.MagicLinkTokenScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => MagicLinkTokenScalarWhereWithAggregatesInputSchema), z.lazy(() => MagicLinkTokenScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => MagicLinkTokenScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MagicLinkTokenScalarWhereWithAggregatesInputSchema), z.lazy(() => MagicLinkTokenScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  email: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  tokenHash: z.union([ z.lazy(() => StringWithAggregatesFilterSchema), z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema), z.coerce.date() ]).optional(),
  expiresAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema), z.coerce.date() ]).optional(),
  usedAt: z.union([ z.lazy(() => DateTimeNullableWithAggregatesFilterSchema), z.coerce.date() ]).optional().nullable(),
}).strict();

export default MagicLinkTokenScalarWhereWithAggregatesInputSchema;
