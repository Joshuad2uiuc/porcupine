import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusWhereUniqueInputSchema } from './UserContentStatusWhereUniqueInputSchema';
import { UserContentStatusUpdateWithoutUserInputSchema } from './UserContentStatusUpdateWithoutUserInputSchema';
import { UserContentStatusUncheckedUpdateWithoutUserInputSchema } from './UserContentStatusUncheckedUpdateWithoutUserInputSchema';
import { UserContentStatusCreateWithoutUserInputSchema } from './UserContentStatusCreateWithoutUserInputSchema';
import { UserContentStatusUncheckedCreateWithoutUserInputSchema } from './UserContentStatusUncheckedCreateWithoutUserInputSchema';

export const UserContentStatusUpsertWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.UserContentStatusUpsertWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => UserContentStatusWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => UserContentStatusUpdateWithoutUserInputSchema), z.lazy(() => UserContentStatusUncheckedUpdateWithoutUserInputSchema) ]),
  create: z.union([ z.lazy(() => UserContentStatusCreateWithoutUserInputSchema), z.lazy(() => UserContentStatusUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export default UserContentStatusUpsertWithWhereUniqueWithoutUserInputSchema;
