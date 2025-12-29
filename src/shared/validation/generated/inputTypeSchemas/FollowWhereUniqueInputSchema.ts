import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowFollowerIdFollowingIdCompoundUniqueInputSchema } from './FollowFollowerIdFollowingIdCompoundUniqueInputSchema';
import { FollowWhereInputSchema } from './FollowWhereInputSchema';
import { StringFilterSchema } from './StringFilterSchema';
import { DateTimeFilterSchema } from './DateTimeFilterSchema';
import { UserScalarRelationFilterSchema } from './UserScalarRelationFilterSchema';
import { UserWhereInputSchema } from './UserWhereInputSchema';

export const FollowWhereUniqueInputSchema: z.ZodType<Prisma.FollowWhereUniqueInput> = z.union([
  z.object({
    id: z.number(),
    followerId_followingId: z.lazy(() => FollowFollowerIdFollowingIdCompoundUniqueInputSchema),
  }),
  z.object({
    id: z.number(),
  }),
  z.object({
    followerId_followingId: z.lazy(() => FollowFollowerIdFollowingIdCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.number().optional(),
  followerId_followingId: z.lazy(() => FollowFollowerIdFollowingIdCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => FollowWhereInputSchema), z.lazy(() => FollowWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => FollowWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => FollowWhereInputSchema), z.lazy(() => FollowWhereInputSchema).array() ]).optional(),
  followerId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  followingId: z.union([ z.lazy(() => StringFilterSchema), z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema), z.coerce.date() ]).optional(),
  follower: z.union([ z.lazy(() => UserScalarRelationFilterSchema), z.lazy(() => UserWhereInputSchema) ]).optional(),
  following: z.union([ z.lazy(() => UserScalarRelationFilterSchema), z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict());

export default FollowWhereUniqueInputSchema;
