import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { IntFilterSchema } from './IntFilterSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';

export const FollowScalarWhereInputSchema: z.ZodType<Prisma.FollowScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => FollowScalarWhereInputSchema), z.lazy(() => FollowScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => FollowScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => FollowScalarWhereInputSchema), z.lazy(() => FollowScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema), z.number() ]).optional(),
  followerId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  followingId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
}).strict();

export default FollowScalarWhereInputSchema;
