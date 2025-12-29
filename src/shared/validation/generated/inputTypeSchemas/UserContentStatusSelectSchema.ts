import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentArgsSchema } from "../outputTypeSchemas/ContentArgsSchema"
import { UserArgsSchema } from "../outputTypeSchemas/UserArgsSchema"

export const UserContentStatusSelectSchema: z.ZodType<Prisma.UserContentStatusSelect> = z.object({
  id: z.boolean().optional(),
  userId: z.boolean().optional(),
  contentId: z.boolean().optional(),
  status: z.boolean().optional(),
  progress: z.boolean().optional(),
  startedAt: z.boolean().optional(),
  completedAt: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  updatedAt: z.boolean().optional(),
  content: z.union([z.boolean(),z.lazy(() => ContentArgsSchema)]).optional(),
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict()

export default UserContentStatusSelectSchema;
