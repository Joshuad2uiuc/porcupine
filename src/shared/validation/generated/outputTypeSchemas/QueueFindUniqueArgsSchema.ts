import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueWhereUniqueInputSchema } from '../inputTypeSchemas/QueueWhereUniqueInputSchema'

export const QueueFindUniqueArgsSchema: z.ZodType<Omit<Prisma.QueueFindUniqueArgs, "select" | "include">> = z.object({
  where: QueueWhereUniqueInputSchema, 
}).strict();

export default QueueFindUniqueArgsSchema;
