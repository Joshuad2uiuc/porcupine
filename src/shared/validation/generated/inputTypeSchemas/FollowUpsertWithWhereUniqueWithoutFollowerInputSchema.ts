import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowWhereUniqueInputSchema } from './FollowWhereUniqueInputSchema';
import { FollowUpdateWithoutFollowerInputSchema } from './FollowUpdateWithoutFollowerInputSchema';
import { FollowUncheckedUpdateWithoutFollowerInputSchema } from './FollowUncheckedUpdateWithoutFollowerInputSchema';
import { FollowCreateWithoutFollowerInputSchema } from './FollowCreateWithoutFollowerInputSchema';
import { FollowUncheckedCreateWithoutFollowerInputSchema } from './FollowUncheckedCreateWithoutFollowerInputSchema';

export const FollowUpsertWithWhereUniqueWithoutFollowerInputSchema: z.ZodType<Prisma.FollowUpsertWithWhereUniqueWithoutFollowerInput> = z.object({
  where: z.lazy(() => FollowWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => FollowUpdateWithoutFollowerInputSchema), z.lazy(() => FollowUncheckedUpdateWithoutFollowerInputSchema) ]),
  create: z.union([ z.lazy(() => FollowCreateWithoutFollowerInputSchema), z.lazy(() => FollowUncheckedCreateWithoutFollowerInputSchema) ]),
}).strict();

export default FollowUpsertWithWhereUniqueWithoutFollowerInputSchema;
