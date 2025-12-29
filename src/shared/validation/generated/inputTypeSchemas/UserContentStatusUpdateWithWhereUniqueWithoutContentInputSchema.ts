import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusWhereUniqueInputSchema } from './UserContentStatusWhereUniqueInputSchema';
import { UserContentStatusUpdateWithoutContentInputSchema } from './UserContentStatusUpdateWithoutContentInputSchema';
import { UserContentStatusUncheckedUpdateWithoutContentInputSchema } from './UserContentStatusUncheckedUpdateWithoutContentInputSchema';

export const UserContentStatusUpdateWithWhereUniqueWithoutContentInputSchema: z.ZodType<Prisma.UserContentStatusUpdateWithWhereUniqueWithoutContentInput> = z.object({
  where: z.lazy(() => UserContentStatusWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => UserContentStatusUpdateWithoutContentInputSchema), z.lazy(() => UserContentStatusUncheckedUpdateWithoutContentInputSchema) ]),
}).strict();

export default UserContentStatusUpdateWithWhereUniqueWithoutContentInputSchema;
