import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowWhereUniqueInputSchema } from './FollowWhereUniqueInputSchema';
import { FollowUpdateWithoutFollowingInputSchema } from './FollowUpdateWithoutFollowingInputSchema';
import { FollowUncheckedUpdateWithoutFollowingInputSchema } from './FollowUncheckedUpdateWithoutFollowingInputSchema';

export const FollowUpdateWithWhereUniqueWithoutFollowingInputSchema: z.ZodType<Prisma.FollowUpdateWithWhereUniqueWithoutFollowingInput> = z.object({
  where: z.lazy(() => FollowWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => FollowUpdateWithoutFollowingInputSchema), z.lazy(() => FollowUncheckedUpdateWithoutFollowingInputSchema) ]),
}).strict();

export default FollowUpdateWithWhereUniqueWithoutFollowingInputSchema;
