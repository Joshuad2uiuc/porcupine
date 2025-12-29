import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowScalarWhereInputSchema } from './FollowScalarWhereInputSchema';
import { FollowUpdateManyMutationInputSchema } from './FollowUpdateManyMutationInputSchema';
import { FollowUncheckedUpdateManyWithoutFollowerInputSchema } from './FollowUncheckedUpdateManyWithoutFollowerInputSchema';

export const FollowUpdateManyWithWhereWithoutFollowerInputSchema: z.ZodType<Prisma.FollowUpdateManyWithWhereWithoutFollowerInput> = z.object({
  where: z.lazy(() => FollowScalarWhereInputSchema),
  data: z.union([ z.lazy(() => FollowUpdateManyMutationInputSchema), z.lazy(() => FollowUncheckedUpdateManyWithoutFollowerInputSchema) ]),
}).strict();

export default FollowUpdateManyWithWhereWithoutFollowerInputSchema;
