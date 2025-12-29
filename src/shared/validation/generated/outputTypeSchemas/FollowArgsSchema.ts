import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowSelectSchema } from '../inputTypeSchemas/FollowSelectSchema';
import { FollowIncludeSchema } from '../inputTypeSchemas/FollowIncludeSchema';

export const FollowArgsSchema: z.ZodType<Prisma.FollowDefaultArgs> = z.object({
  select: z.lazy(() => FollowSelectSchema).optional(),
  include: z.lazy(() => FollowIncludeSchema).optional(),
}).strict();

export default FollowArgsSchema;
