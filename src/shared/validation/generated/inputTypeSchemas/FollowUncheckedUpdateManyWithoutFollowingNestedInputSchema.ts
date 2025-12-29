import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowCreateWithoutFollowingInputSchema } from './FollowCreateWithoutFollowingInputSchema';
import { FollowUncheckedCreateWithoutFollowingInputSchema } from './FollowUncheckedCreateWithoutFollowingInputSchema';
import { FollowCreateOrConnectWithoutFollowingInputSchema } from './FollowCreateOrConnectWithoutFollowingInputSchema';
import { FollowUpsertWithWhereUniqueWithoutFollowingInputSchema } from './FollowUpsertWithWhereUniqueWithoutFollowingInputSchema';
import { FollowCreateManyFollowingInputEnvelopeSchema } from './FollowCreateManyFollowingInputEnvelopeSchema';
import { FollowWhereUniqueInputSchema } from './FollowWhereUniqueInputSchema';
import { FollowUpdateWithWhereUniqueWithoutFollowingInputSchema } from './FollowUpdateWithWhereUniqueWithoutFollowingInputSchema';
import { FollowUpdateManyWithWhereWithoutFollowingInputSchema } from './FollowUpdateManyWithWhereWithoutFollowingInputSchema';
import { FollowScalarWhereInputSchema } from './FollowScalarWhereInputSchema';

export const FollowUncheckedUpdateManyWithoutFollowingNestedInputSchema: z.ZodType<Prisma.FollowUncheckedUpdateManyWithoutFollowingNestedInput> = z.object({
  create: z.union([ z.lazy(() => FollowCreateWithoutFollowingInputSchema), z.lazy(() => FollowCreateWithoutFollowingInputSchema).array(), z.lazy(() => FollowUncheckedCreateWithoutFollowingInputSchema), z.lazy(() => FollowUncheckedCreateWithoutFollowingInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FollowCreateOrConnectWithoutFollowingInputSchema), z.lazy(() => FollowCreateOrConnectWithoutFollowingInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => FollowUpsertWithWhereUniqueWithoutFollowingInputSchema), z.lazy(() => FollowUpsertWithWhereUniqueWithoutFollowingInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FollowCreateManyFollowingInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => FollowWhereUniqueInputSchema), z.lazy(() => FollowWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => FollowWhereUniqueInputSchema), z.lazy(() => FollowWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => FollowWhereUniqueInputSchema), z.lazy(() => FollowWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => FollowWhereUniqueInputSchema), z.lazy(() => FollowWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => FollowUpdateWithWhereUniqueWithoutFollowingInputSchema), z.lazy(() => FollowUpdateWithWhereUniqueWithoutFollowingInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => FollowUpdateManyWithWhereWithoutFollowingInputSchema), z.lazy(() => FollowUpdateManyWithWhereWithoutFollowingInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => FollowScalarWhereInputSchema), z.lazy(() => FollowScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default FollowUncheckedUpdateManyWithoutFollowingNestedInputSchema;
