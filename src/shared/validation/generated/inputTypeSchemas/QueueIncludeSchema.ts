import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserArgsSchema } from "../outputTypeSchemas/UserArgsSchema"
import { QueueItemFindManyArgsSchema } from "../outputTypeSchemas/QueueItemFindManyArgsSchema"
import { QueueCountOutputTypeArgsSchema } from "../outputTypeSchemas/QueueCountOutputTypeArgsSchema"

export const QueueIncludeSchema: z.ZodType<Prisma.QueueInclude> = z.object({
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
  items: z.union([z.boolean(),z.lazy(() => QueueItemFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => QueueCountOutputTypeArgsSchema)]).optional(),
}).strict();

export default QueueIncludeSchema;
