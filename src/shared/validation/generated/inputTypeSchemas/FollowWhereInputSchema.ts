import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { IntFilterSchema } from './IntFilterSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { UserScalarRelationFilterSchema } from './UserScalarRelationFilterSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const FollowWhereInputSchema: z.ZodType<Prisma.FollowWhereInput> = z.object({
  AND: z.union([ z.lazy(() => FollowWhereInputSchema), z.lazy(() => FollowWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => FollowWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => FollowWhereInputSchema), z.lazy(() => FollowWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema), z.number() ]).optional(),
  followerId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  followingId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  follower: z.union([ z.lazy(() => UserScalarRelationFilterSchema), z.lazy(() => UserWhereInputSchema) ]).optional(),
  following: z.union([ z.lazy(() => UserScalarRelationFilterSchema), z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict();

export default FollowWhereInputSchema;
