import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowWhereUniqueInputSchema } from './FollowWhereUniqueInputSchema';
import { FollowCreateWithoutFollowerInputSchema } from './FollowCreateWithoutFollowerInputSchema';
import { FollowUncheckedCreateWithoutFollowerInputSchema } from './FollowUncheckedCreateWithoutFollowerInputSchema';

export const FollowCreateOrConnectWithoutFollowerInputSchema: z.ZodType<Prisma.FollowCreateOrConnectWithoutFollowerInput> = z.object({
  where: z.lazy(() => FollowWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => FollowCreateWithoutFollowerInputSchema), z.lazy(() => FollowUncheckedCreateWithoutFollowerInputSchema) ]),
}).strict();

export default FollowCreateOrConnectWithoutFollowerInputSchema;
