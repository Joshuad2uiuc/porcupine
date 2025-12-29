import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusScalarWhereInputSchema } from './UserContentStatusScalarWhereInputSchema';
import { UserContentStatusUpdateManyMutationInputSchema } from './UserContentStatusUpdateManyMutationInputSchema';
import { UserContentStatusUncheckedUpdateManyWithoutContentInputSchema } from './UserContentStatusUncheckedUpdateManyWithoutContentInputSchema';

export const UserContentStatusUpdateManyWithWhereWithoutContentInputSchema: z.ZodType<Prisma.UserContentStatusUpdateManyWithWhereWithoutContentInput> = z.object({
  where: z.lazy(() => UserContentStatusScalarWhereInputSchema),
  data: z.union([ z.lazy(() => UserContentStatusUpdateManyMutationInputSchema), z.lazy(() => UserContentStatusUncheckedUpdateManyWithoutContentInputSchema) ]),
}).strict();

export default UserContentStatusUpdateManyWithWhereWithoutContentInputSchema;
