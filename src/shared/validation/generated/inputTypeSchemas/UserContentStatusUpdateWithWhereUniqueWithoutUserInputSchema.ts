import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusWhereUniqueInputSchema } from './UserContentStatusWhereUniqueInputSchema';
import { UserContentStatusUpdateWithoutUserInputSchema } from './UserContentStatusUpdateWithoutUserInputSchema';
import { UserContentStatusUncheckedUpdateWithoutUserInputSchema } from './UserContentStatusUncheckedUpdateWithoutUserInputSchema';

export const UserContentStatusUpdateWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.UserContentStatusUpdateWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => UserContentStatusWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => UserContentStatusUpdateWithoutUserInputSchema), z.lazy(() => UserContentStatusUncheckedUpdateWithoutUserInputSchema) ]),
}).strict();

export default UserContentStatusUpdateWithWhereUniqueWithoutUserInputSchema;
