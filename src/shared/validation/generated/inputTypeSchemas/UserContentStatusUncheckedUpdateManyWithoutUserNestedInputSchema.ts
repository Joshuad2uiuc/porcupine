import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusCreateWithoutUserInputSchema } from './UserContentStatusCreateWithoutUserInputSchema';
import { UserContentStatusUncheckedCreateWithoutUserInputSchema } from './UserContentStatusUncheckedCreateWithoutUserInputSchema';
import { UserContentStatusCreateOrConnectWithoutUserInputSchema } from './UserContentStatusCreateOrConnectWithoutUserInputSchema';
import { UserContentStatusUpsertWithWhereUniqueWithoutUserInputSchema } from './UserContentStatusUpsertWithWhereUniqueWithoutUserInputSchema';
import { UserContentStatusCreateManyUserInputEnvelopeSchema } from './UserContentStatusCreateManyUserInputEnvelopeSchema';
import { UserContentStatusWhereUniqueInputSchema } from './UserContentStatusWhereUniqueInputSchema';
import { UserContentStatusUpdateWithWhereUniqueWithoutUserInputSchema } from './UserContentStatusUpdateWithWhereUniqueWithoutUserInputSchema';
import { UserContentStatusUpdateManyWithWhereWithoutUserInputSchema } from './UserContentStatusUpdateManyWithWhereWithoutUserInputSchema';
import { UserContentStatusScalarWhereInputSchema } from './UserContentStatusScalarWhereInputSchema';

export const UserContentStatusUncheckedUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.UserContentStatusUncheckedUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserContentStatusCreateWithoutUserInputSchema), z.lazy(() => UserContentStatusCreateWithoutUserInputSchema).array(), z.lazy(() => UserContentStatusUncheckedCreateWithoutUserInputSchema), z.lazy(() => UserContentStatusUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => UserContentStatusCreateOrConnectWithoutUserInputSchema), z.lazy(() => UserContentStatusCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => UserContentStatusUpsertWithWhereUniqueWithoutUserInputSchema), z.lazy(() => UserContentStatusUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => UserContentStatusCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => UserContentStatusWhereUniqueInputSchema), z.lazy(() => UserContentStatusWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => UserContentStatusWhereUniqueInputSchema), z.lazy(() => UserContentStatusWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => UserContentStatusWhereUniqueInputSchema), z.lazy(() => UserContentStatusWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => UserContentStatusWhereUniqueInputSchema), z.lazy(() => UserContentStatusWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => UserContentStatusUpdateWithWhereUniqueWithoutUserInputSchema), z.lazy(() => UserContentStatusUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => UserContentStatusUpdateManyWithWhereWithoutUserInputSchema), z.lazy(() => UserContentStatusUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => UserContentStatusScalarWhereInputSchema), z.lazy(() => UserContentStatusScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default UserContentStatusUncheckedUpdateManyWithoutUserNestedInputSchema;
