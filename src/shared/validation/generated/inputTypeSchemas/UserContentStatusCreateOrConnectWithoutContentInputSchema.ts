import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusWhereUniqueInputSchema } from './UserContentStatusWhereUniqueInputSchema';
import { UserContentStatusCreateWithoutContentInputSchema } from './UserContentStatusCreateWithoutContentInputSchema';
import { UserContentStatusUncheckedCreateWithoutContentInputSchema } from './UserContentStatusUncheckedCreateWithoutContentInputSchema';

export const UserContentStatusCreateOrConnectWithoutContentInputSchema: z.ZodType<Prisma.UserContentStatusCreateOrConnectWithoutContentInput> = z.object({
  where: z.lazy(() => UserContentStatusWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserContentStatusCreateWithoutContentInputSchema), z.lazy(() => UserContentStatusUncheckedCreateWithoutContentInputSchema) ]),
}).strict();

export default UserContentStatusCreateOrConnectWithoutContentInputSchema;
