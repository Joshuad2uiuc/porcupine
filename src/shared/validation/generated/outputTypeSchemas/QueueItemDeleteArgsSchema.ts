import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemWhereUniqueInputSchema } from '../inputTypeSchemas/QueueItemWhereUniqueInputSchema'

export const QueueItemDeleteArgsSchema: z.ZodType<Omit<Prisma.QueueItemDeleteArgs, "select" | "include">> = z.object({
  where: QueueItemWhereUniqueInputSchema, 
}).strict();

export default QueueItemDeleteArgsSchema;
