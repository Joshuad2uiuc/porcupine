import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentArgsSchema } from "../outputTypeSchemas/ContentArgsSchema"
import { UserArgsSchema } from "../outputTypeSchemas/UserArgsSchema"

export const PostSelectSchema: z.ZodType<Prisma.PostSelect> = z.object({
  id: z.boolean().optional(),
  userId: z.boolean().optional(),
  contentId: z.boolean().optional(),
  actionType: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  updatedAt: z.boolean().optional(),
  content: z.union([z.boolean(),z.lazy(() => ContentArgsSchema)]).optional(),
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict()

export default PostSelectSchema;
