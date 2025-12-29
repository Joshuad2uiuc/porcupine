import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentArgsSchema } from "../outputTypeSchemas/ContentArgsSchema"
import { QueueArgsSchema } from "../outputTypeSchemas/QueueArgsSchema"

export const QueueItemIncludeSchema: z.ZodType<Prisma.QueueItemInclude> = z.object({
  content: z.union([z.boolean(),z.lazy(() => ContentArgsSchema)]).optional(),
  queue: z.union([z.boolean(),z.lazy(() => QueueArgsSchema)]).optional(),
}).strict();

export default QueueItemIncludeSchema;
