import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowScalarWhereInputSchema } from './FollowScalarWhereInputSchema';
import { FollowUpdateManyMutationInputSchema } from './FollowUpdateManyMutationInputSchema';
import { FollowUncheckedUpdateManyWithoutFollowingInputSchema } from './FollowUncheckedUpdateManyWithoutFollowingInputSchema';

export const FollowUpdateManyWithWhereWithoutFollowingInputSchema: z.ZodType<Prisma.FollowUpdateManyWithWhereWithoutFollowingInput> = z.object({
  where: z.lazy(() => FollowScalarWhereInputSchema),
  data: z.union([ z.lazy(() => FollowUpdateManyMutationInputSchema), z.lazy(() => FollowUncheckedUpdateManyWithoutFollowingInputSchema) ]),
}).strict();

export default FollowUpdateManyWithWhereWithoutFollowingInputSchema;
