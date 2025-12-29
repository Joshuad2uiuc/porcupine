import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowWhereUniqueInputSchema } from './FollowWhereUniqueInputSchema';
import { FollowCreateWithoutFollowingInputSchema } from './FollowCreateWithoutFollowingInputSchema';
import { FollowUncheckedCreateWithoutFollowingInputSchema } from './FollowUncheckedCreateWithoutFollowingInputSchema';

export const FollowCreateOrConnectWithoutFollowingInputSchema: z.ZodType<Prisma.FollowCreateOrConnectWithoutFollowingInput> = z.object({
  where: z.lazy(() => FollowWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => FollowCreateWithoutFollowingInputSchema), z.lazy(() => FollowUncheckedCreateWithoutFollowingInputSchema) ]),
}).strict();

export default FollowCreateOrConnectWithoutFollowingInputSchema;
