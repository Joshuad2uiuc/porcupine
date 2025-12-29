import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserArgsSchema } from "../outputTypeSchemas/UserArgsSchema"

export const FollowIncludeSchema: z.ZodType<Prisma.FollowInclude> = z.object({
  follower: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
  following: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict();

export default FollowIncludeSchema;
