import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemWhereUniqueInputSchema } from '../inputTypeSchemas/QueueItemWhereUniqueInputSchema'

export const QueueItemFindUniqueArgsSchema: z.ZodType<Omit<Prisma.QueueItemFindUniqueArgs, "select" | "include">> = z.object({
  where: QueueItemWhereUniqueInputSchema, 
}).strict();

export default QueueItemFindUniqueArgsSchema;
