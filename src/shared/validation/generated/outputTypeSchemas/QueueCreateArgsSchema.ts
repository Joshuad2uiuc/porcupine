import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueCreateInputSchema } from '../inputTypeSchemas/QueueCreateInputSchema'
import { QueueUncheckedCreateInputSchema } from '../inputTypeSchemas/QueueUncheckedCreateInputSchema'

export const QueueCreateArgsSchema: z.ZodType<Omit<Prisma.QueueCreateArgs, "select" | "include">> = z.object({
  data: z.union([ QueueCreateInputSchema, QueueUncheckedCreateInputSchema ]),
}).strict();

export default QueueCreateArgsSchema;
