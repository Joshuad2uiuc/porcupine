import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowCreateManyFollowingInputSchema } from './FollowCreateManyFollowingInputSchema';

export const FollowCreateManyFollowingInputEnvelopeSchema: z.ZodType<Prisma.FollowCreateManyFollowingInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => FollowCreateManyFollowingInputSchema), z.lazy(() => FollowCreateManyFollowingInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default FollowCreateManyFollowingInputEnvelopeSchema;
