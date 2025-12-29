import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusScalarWhereInputSchema } from './UserContentStatusScalarWhereInputSchema';
import { UserContentStatusUpdateManyMutationInputSchema } from './UserContentStatusUpdateManyMutationInputSchema';
import { UserContentStatusUncheckedUpdateManyWithoutUserInputSchema } from './UserContentStatusUncheckedUpdateManyWithoutUserInputSchema';

export const UserContentStatusUpdateManyWithWhereWithoutUserInputSchema: z.ZodType<Prisma.UserContentStatusUpdateManyWithWhereWithoutUserInput> = z.object({
  where: z.lazy(() => UserContentStatusScalarWhereInputSchema),
  data: z.union([ z.lazy(() => UserContentStatusUpdateManyMutationInputSchema), z.lazy(() => UserContentStatusUncheckedUpdateManyWithoutUserInputSchema) ]),
}).strict();

export default UserContentStatusUpdateManyWithWhereWithoutUserInputSchema;
