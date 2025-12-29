import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueCountOutputTypeSelectSchema } from './QueueCountOutputTypeSelectSchema';

export const QueueCountOutputTypeArgsSchema: z.ZodType<Prisma.QueueCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => QueueCountOutputTypeSelectSchema).nullish(),
}).strict();

export default QueueCountOutputTypeSelectSchema;
