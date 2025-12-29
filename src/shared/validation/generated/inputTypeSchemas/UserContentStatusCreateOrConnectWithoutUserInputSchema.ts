import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusWhereUniqueInputSchema } from './UserContentStatusWhereUniqueInputSchema';
import { UserContentStatusCreateWithoutUserInputSchema } from './UserContentStatusCreateWithoutUserInputSchema';
import { UserContentStatusUncheckedCreateWithoutUserInputSchema } from './UserContentStatusUncheckedCreateWithoutUserInputSchema';

export const UserContentStatusCreateOrConnectWithoutUserInputSchema: z.ZodType<Prisma.UserContentStatusCreateOrConnectWithoutUserInput> = z.object({
  where: z.lazy(() => UserContentStatusWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserContentStatusCreateWithoutUserInputSchema), z.lazy(() => UserContentStatusUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export default UserContentStatusCreateOrConnectWithoutUserInputSchema;
