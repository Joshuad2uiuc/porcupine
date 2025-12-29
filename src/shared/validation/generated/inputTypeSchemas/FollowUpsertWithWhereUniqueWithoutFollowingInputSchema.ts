import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowWhereUniqueInputSchema } from './FollowWhereUniqueInputSchema';
import { FollowUpdateWithoutFollowingInputSchema } from './FollowUpdateWithoutFollowingInputSchema';
import { FollowUncheckedUpdateWithoutFollowingInputSchema } from './FollowUncheckedUpdateWithoutFollowingInputSchema';
import { FollowCreateWithoutFollowingInputSchema } from './FollowCreateWithoutFollowingInputSchema';
import { FollowUncheckedCreateWithoutFollowingInputSchema } from './FollowUncheckedCreateWithoutFollowingInputSchema';

export const FollowUpsertWithWhereUniqueWithoutFollowingInputSchema: z.ZodType<Prisma.FollowUpsertWithWhereUniqueWithoutFollowingInput> = z.object({
  where: z.lazy(() => FollowWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => FollowUpdateWithoutFollowingInputSchema), z.lazy(() => FollowUncheckedUpdateWithoutFollowingInputSchema) ]),
  create: z.union([ z.lazy(() => FollowCreateWithoutFollowingInputSchema), z.lazy(() => FollowUncheckedCreateWithoutFollowingInputSchema) ]),
}).strict();

export default FollowUpsertWithWhereUniqueWithoutFollowingInputSchema;
