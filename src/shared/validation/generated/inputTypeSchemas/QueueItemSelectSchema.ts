import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentArgsSchema } from "../outputTypeSchemas/ContentArgsSchema"
import { QueueArgsSchema } from "../outputTypeSchemas/QueueArgsSchema"

export const QueueItemSelectSchema: z.ZodType<Prisma.QueueItemSelect> = z.object({
  id: z.boolean().optional(),
  queueId: z.boolean().optional(),
  contentId: z.boolean().optional(),
  position: z.boolean().optional(),
  addedAt: z.boolean().optional(),
  content: z.union([z.boolean(),z.lazy(() => ContentArgsSchema)]).optional(),
  queue: z.union([z.boolean(),z.lazy(() => QueueArgsSchema)]).optional(),
}).strict()

export default QueueItemSelectSchema;
