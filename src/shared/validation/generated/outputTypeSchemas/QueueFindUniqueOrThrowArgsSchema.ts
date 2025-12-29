import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueWhereUniqueInputSchema } from '../inputTypeSchemas/QueueWhereUniqueInputSchema'

export const QueueFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.QueueFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: QueueWhereUniqueInputSchema, 
}).strict();

export default QueueFindUniqueOrThrowArgsSchema;
