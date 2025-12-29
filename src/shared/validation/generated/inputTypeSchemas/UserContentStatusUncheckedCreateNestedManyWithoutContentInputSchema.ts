import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusCreateWithoutContentInputSchema } from './UserContentStatusCreateWithoutContentInputSchema';
import { UserContentStatusUncheckedCreateWithoutContentInputSchema } from './UserContentStatusUncheckedCreateWithoutContentInputSchema';
import { UserContentStatusCreateOrConnectWithoutContentInputSchema } from './UserContentStatusCreateOrConnectWithoutContentInputSchema';
import { UserContentStatusCreateManyContentInputEnvelopeSchema } from './UserContentStatusCreateManyContentInputEnvelopeSchema';
import { UserContentStatusWhereUniqueInputSchema } from './UserContentStatusWhereUniqueInputSchema';

export const UserContentStatusUncheckedCreateNestedManyWithoutContentInputSchema: z.ZodType<Prisma.UserContentStatusUncheckedCreateNestedManyWithoutContentInput> = z.object({
  create: z.union([ z.lazy(() => UserContentStatusCreateWithoutContentInputSchema), z.lazy(() => UserContentStatusCreateWithoutContentInputSchema).array(), z.lazy(() => UserContentStatusUncheckedCreateWithoutContentInputSchema), z.lazy(() => UserContentStatusUncheckedCreateWithoutContentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => UserContentStatusCreateOrConnectWithoutContentInputSchema), z.lazy(() => UserContentStatusCreateOrConnectWithoutContentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => UserContentStatusCreateManyContentInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => UserContentStatusWhereUniqueInputSchema), z.lazy(() => UserContentStatusWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default UserContentStatusUncheckedCreateNestedManyWithoutContentInputSchema;
