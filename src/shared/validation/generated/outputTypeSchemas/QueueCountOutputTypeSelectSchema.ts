import { z } from 'zod';
import type { Prisma } from '@prisma/client';

export const QueueCountOutputTypeSelectSchema: z.ZodType<Prisma.QueueCountOutputTypeSelect> = z.object({
  items: z.boolean().optional(),
}).strict();

export default QueueCountOutputTypeSelectSchema;
