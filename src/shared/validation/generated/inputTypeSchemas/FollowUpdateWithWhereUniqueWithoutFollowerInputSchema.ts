import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowWhereUniqueInputSchema } from './FollowWhereUniqueInputSchema';
import { FollowUpdateWithoutFollowerInputSchema } from './FollowUpdateWithoutFollowerInputSchema';
import { FollowUncheckedUpdateWithoutFollowerInputSchema } from './FollowUncheckedUpdateWithoutFollowerInputSchema';

export const FollowUpdateWithWhereUniqueWithoutFollowerInputSchema: z.ZodType<Prisma.FollowUpdateWithWhereUniqueWithoutFollowerInput> = z.object({
  where: z.lazy(() => FollowWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => FollowUpdateWithoutFollowerInputSchema), z.lazy(() => FollowUncheckedUpdateWithoutFollowerInputSchema) ]),
}).strict();

export default FollowUpdateWithWhereUniqueWithoutFollowerInputSchema;
