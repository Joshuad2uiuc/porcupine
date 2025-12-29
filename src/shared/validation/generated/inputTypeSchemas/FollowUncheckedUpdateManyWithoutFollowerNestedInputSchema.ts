import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowCreateWithoutFollowerInputSchema } from './FollowCreateWithoutFollowerInputSchema';
import { FollowUncheckedCreateWithoutFollowerInputSchema } from './FollowUncheckedCreateWithoutFollowerInputSchema';
import { FollowCreateOrConnectWithoutFollowerInputSchema } from './FollowCreateOrConnectWithoutFollowerInputSchema';
import { FollowUpsertWithWhereUniqueWithoutFollowerInputSchema } from './FollowUpsertWithWhereUniqueWithoutFollowerInputSchema';
import { FollowCreateManyFollowerInputEnvelopeSchema } from './FollowCreateManyFollowerInputEnvelopeSchema';
import { FollowWhereUniqueInputSchema } from './FollowWhereUniqueInputSchema';
import { FollowUpdateWithWhereUniqueWithoutFollowerInputSchema } from './FollowUpdateWithWhereUniqueWithoutFollowerInputSchema';
import { FollowUpdateManyWithWhereWithoutFollowerInputSchema } from './FollowUpdateManyWithWhereWithoutFollowerInputSchema';
import { FollowScalarWhereInputSchema } from './FollowScalarWhereInputSchema';

export const FollowUncheckedUpdateManyWithoutFollowerNestedInputSchema: z.ZodType<Prisma.FollowUncheckedUpdateManyWithoutFollowerNestedInput> = z.object({
  create: z.union([ z.lazy(() => FollowCreateWithoutFollowerInputSchema), z.lazy(() => FollowCreateWithoutFollowerInputSchema).array(), z.lazy(() => FollowUncheckedCreateWithoutFollowerInputSchema), z.lazy(() => FollowUncheckedCreateWithoutFollowerInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FollowCreateOrConnectWithoutFollowerInputSchema), z.lazy(() => FollowCreateOrConnectWithoutFollowerInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => FollowUpsertWithWhereUniqueWithoutFollowerInputSchema), z.lazy(() => FollowUpsertWithWhereUniqueWithoutFollowerInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FollowCreateManyFollowerInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => FollowWhereUniqueInputSchema), z.lazy(() => FollowWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => FollowWhereUniqueInputSchema), z.lazy(() => FollowWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => FollowWhereUniqueInputSchema), z.lazy(() => FollowWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => FollowWhereUniqueInputSchema), z.lazy(() => FollowWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => FollowUpdateWithWhereUniqueWithoutFollowerInputSchema), z.lazy(() => FollowUpdateWithWhereUniqueWithoutFollowerInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => FollowUpdateManyWithWhereWithoutFollowerInputSchema), z.lazy(() => FollowUpdateManyWithWhereWithoutFollowerInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => FollowScalarWhereInputSchema), z.lazy(() => FollowScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default FollowUncheckedUpdateManyWithoutFollowerNestedInputSchema;
