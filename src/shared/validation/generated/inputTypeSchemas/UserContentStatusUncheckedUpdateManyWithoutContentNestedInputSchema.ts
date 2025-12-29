import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusCreateWithoutContentInputSchema } from './UserContentStatusCreateWithoutContentInputSchema';
import { UserContentStatusUncheckedCreateWithoutContentInputSchema } from './UserContentStatusUncheckedCreateWithoutContentInputSchema';
import { UserContentStatusCreateOrConnectWithoutContentInputSchema } from './UserContentStatusCreateOrConnectWithoutContentInputSchema';
import { UserContentStatusUpsertWithWhereUniqueWithoutContentInputSchema } from './UserContentStatusUpsertWithWhereUniqueWithoutContentInputSchema';
import { UserContentStatusCreateManyContentInputEnvelopeSchema } from './UserContentStatusCreateManyContentInputEnvelopeSchema';
import { UserContentStatusWhereUniqueInputSchema } from './UserContentStatusWhereUniqueInputSchema';
import { UserContentStatusUpdateWithWhereUniqueWithoutContentInputSchema } from './UserContentStatusUpdateWithWhereUniqueWithoutContentInputSchema';
import { UserContentStatusUpdateManyWithWhereWithoutContentInputSchema } from './UserContentStatusUpdateManyWithWhereWithoutContentInputSchema';
import { UserContentStatusScalarWhereInputSchema } from './UserContentStatusScalarWhereInputSchema';

export const UserContentStatusUncheckedUpdateManyWithoutContentNestedInputSchema: z.ZodType<Prisma.UserContentStatusUncheckedUpdateManyWithoutContentNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserContentStatusCreateWithoutContentInputSchema), z.lazy(() => UserContentStatusCreateWithoutContentInputSchema).array(), z.lazy(() => UserContentStatusUncheckedCreateWithoutContentInputSchema), z.lazy(() => UserContentStatusUncheckedCreateWithoutContentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => UserContentStatusCreateOrConnectWithoutContentInputSchema), z.lazy(() => UserContentStatusCreateOrConnectWithoutContentInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => UserContentStatusUpsertWithWhereUniqueWithoutContentInputSchema), z.lazy(() => UserContentStatusUpsertWithWhereUniqueWithoutContentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => UserContentStatusCreateManyContentInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => UserContentStatusWhereUniqueInputSchema), z.lazy(() => UserContentStatusWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => UserContentStatusWhereUniqueInputSchema), z.lazy(() => UserContentStatusWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => UserContentStatusWhereUniqueInputSchema), z.lazy(() => UserContentStatusWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => UserContentStatusWhereUniqueInputSchema), z.lazy(() => UserContentStatusWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => UserContentStatusUpdateWithWhereUniqueWithoutContentInputSchema), z.lazy(() => UserContentStatusUpdateWithWhereUniqueWithoutContentInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => UserContentStatusUpdateManyWithWhereWithoutContentInputSchema), z.lazy(() => UserContentStatusUpdateManyWithWhereWithoutContentInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => UserContentStatusScalarWhereInputSchema), z.lazy(() => UserContentStatusScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default UserContentStatusUncheckedUpdateManyWithoutContentNestedInputSchema;
