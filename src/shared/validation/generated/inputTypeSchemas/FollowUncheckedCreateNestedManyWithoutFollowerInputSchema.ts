import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowCreateWithoutFollowerInputSchema } from './FollowCreateWithoutFollowerInputSchema';
import { FollowUncheckedCreateWithoutFollowerInputSchema } from './FollowUncheckedCreateWithoutFollowerInputSchema';
import { FollowCreateOrConnectWithoutFollowerInputSchema } from './FollowCreateOrConnectWithoutFollowerInputSchema';
import { FollowCreateManyFollowerInputEnvelopeSchema } from './FollowCreateManyFollowerInputEnvelopeSchema';
import { FollowWhereUniqueInputSchema } from './FollowWhereUniqueInputSchema';

export const FollowUncheckedCreateNestedManyWithoutFollowerInputSchema: z.ZodType<Prisma.FollowUncheckedCreateNestedManyWithoutFollowerInput> = z.object({
  create: z.union([ z.lazy(() => FollowCreateWithoutFollowerInputSchema), z.lazy(() => FollowCreateWithoutFollowerInputSchema).array(), z.lazy(() => FollowUncheckedCreateWithoutFollowerInputSchema), z.lazy(() => FollowUncheckedCreateWithoutFollowerInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FollowCreateOrConnectWithoutFollowerInputSchema), z.lazy(() => FollowCreateOrConnectWithoutFollowerInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FollowCreateManyFollowerInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => FollowWhereUniqueInputSchema), z.lazy(() => FollowWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default FollowUncheckedCreateNestedManyWithoutFollowerInputSchema;
