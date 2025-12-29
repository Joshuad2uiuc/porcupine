import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemWhereUniqueInputSchema } from '../inputTypeSchemas/QueueItemWhereUniqueInputSchema'

export const QueueItemFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.QueueItemFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: QueueItemWhereUniqueInputSchema, 
}).strict();

export default QueueItemFindUniqueOrThrowArgsSchema;
