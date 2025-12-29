import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { MagicLinkTokenWhereInputSchema } from './MagicLinkTokenWhereInputSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { DateTimeNullableFilterSchema } from './DateTimeNullableFilterSchema';

export const MagicLinkTokenWhereUniqueInputSchema: z.ZodType<Prisma.MagicLinkTokenWhereUniqueInput> = z.union([
  z.object({
    id: z.string(),
    tokenHash: z.string(),
  }),
  z.object({
    id: z.string(),
  }),
  z.object({
    tokenHash: z.string(),
  }),
])
.and(z.object({
  id: z.string().optional(),
  tokenHash: z.string().optional(),
  AND: z.union([ z.lazy(() => MagicLinkTokenWhereInputSchema), z.lazy(() => MagicLinkTokenWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => MagicLinkTokenWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MagicLinkTokenWhereInputSchema), z.lazy(() => MagicLinkTokenWhereInputSchema).array() ]).optional(),
  email: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  expiresAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  usedAt: z.union([ z.lazy(() => DateTimeNullableFilterSchema), z.coerce.date() ]).optional().nullable(),
}).strict());

export default MagicLinkTokenWhereUniqueInputSchema;
