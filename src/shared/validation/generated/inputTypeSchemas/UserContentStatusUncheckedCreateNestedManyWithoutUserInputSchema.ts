import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusCreateWithoutUserInputSchema } from './UserContentStatusCreateWithoutUserInputSchema';
import { UserContentStatusUncheckedCreateWithoutUserInputSchema } from './UserContentStatusUncheckedCreateWithoutUserInputSchema';
import { UserContentStatusCreateOrConnectWithoutUserInputSchema } from './UserContentStatusCreateOrConnectWithoutUserInputSchema';
import { UserContentStatusCreateManyUserInputEnvelopeSchema } from './UserContentStatusCreateManyUserInputEnvelopeSchema';
import { UserContentStatusWhereUniqueInputSchema } from './UserContentStatusWhereUniqueInputSchema';

export const UserContentStatusUncheckedCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.UserContentStatusUncheckedCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => UserContentStatusCreateWithoutUserInputSchema), z.lazy(() => UserContentStatusCreateWithoutUserInputSchema).array(), z.lazy(() => UserContentStatusUncheckedCreateWithoutUserInputSchema), z.lazy(() => UserContentStatusUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => UserContentStatusCreateOrConnectWithoutUserInputSchema), z.lazy(() => UserContentStatusCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => UserContentStatusCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => UserContentStatusWhereUniqueInputSchema), z.lazy(() => UserContentStatusWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default UserContentStatusUncheckedCreateNestedManyWithoutUserInputSchema;
