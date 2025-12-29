import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemCreateInputSchema } from '../inputTypeSchemas/QueueItemCreateInputSchema'
import { QueueItemUncheckedCreateInputSchema } from '../inputTypeSchemas/QueueItemUncheckedCreateInputSchema'

export const QueueItemCreateArgsSchema: z.ZodType<Omit<Prisma.QueueItemCreateArgs, "select" | "include">> = z.object({
  data: z.union([ QueueItemCreateInputSchema, QueueItemUncheckedCreateInputSchema ]),
}).strict();

export default QueueItemCreateArgsSchema;
