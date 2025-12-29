import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowCreateWithoutFollowingInputSchema } from './FollowCreateWithoutFollowingInputSchema';
import { FollowUncheckedCreateWithoutFollowingInputSchema } from './FollowUncheckedCreateWithoutFollowingInputSchema';
import { FollowCreateOrConnectWithoutFollowingInputSchema } from './FollowCreateOrConnectWithoutFollowingInputSchema';
import { FollowCreateManyFollowingInputEnvelopeSchema } from './FollowCreateManyFollowingInputEnvelopeSchema';
import { FollowWhereUniqueInputSchema } from './FollowWhereUniqueInputSchema';

export const FollowUncheckedCreateNestedManyWithoutFollowingInputSchema: z.ZodType<Prisma.FollowUncheckedCreateNestedManyWithoutFollowingInput> = z.object({
  create: z.union([ z.lazy(() => FollowCreateWithoutFollowingInputSchema), z.lazy(() => FollowCreateWithoutFollowingInputSchema).array(), z.lazy(() => FollowUncheckedCreateWithoutFollowingInputSchema), z.lazy(() => FollowUncheckedCreateWithoutFollowingInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FollowCreateOrConnectWithoutFollowingInputSchema), z.lazy(() => FollowCreateOrConnectWithoutFollowingInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FollowCreateManyFollowingInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => FollowWhereUniqueInputSchema), z.lazy(() => FollowWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default FollowUncheckedCreateNestedManyWithoutFollowingInputSchema;
