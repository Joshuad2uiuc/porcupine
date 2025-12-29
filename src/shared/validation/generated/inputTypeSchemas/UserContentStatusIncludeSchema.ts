import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentArgsSchema } from "../outputTypeSchemas/ContentArgsSchema"
import { UserArgsSchema } from "../outputTypeSchemas/UserArgsSchema"

export const UserContentStatusIncludeSchema: z.ZodType<Prisma.UserContentStatusInclude> = z.object({
  content: z.union([z.boolean(),z.lazy(() => ContentArgsSchema)]).optional(),
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict();

export default UserContentStatusIncludeSchema;
