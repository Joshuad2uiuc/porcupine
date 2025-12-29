import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { FollowCreateManyFollowerInputSchema } from './FollowCreateManyFollowerInputSchema';

export const FollowCreateManyFollowerInputEnvelopeSchema: z.ZodType<Prisma.FollowCreateManyFollowerInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => FollowCreateManyFollowerInputSchema), z.lazy(() => FollowCreateManyFollowerInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default FollowCreateManyFollowerInputEnvelopeSchema;
