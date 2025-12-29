import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { DateTimeNullableFilterSchema } from './DateTimeNullableFilterSchema';

export const MagicLinkTokenWhereInputSchema: z.ZodType<Prisma.MagicLinkTokenWhereInput> = z.object({
  AND: z.union([ z.lazy(() => MagicLinkTokenWhereInputSchema), z.lazy(() => MagicLinkTokenWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => MagicLinkTokenWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MagicLinkTokenWhereInputSchema), z.lazy(() => MagicLinkTokenWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  email: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  tokenHash: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  expiresAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  usedAt: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
}).strict();

export default MagicLinkTokenWhereInputSchema;
