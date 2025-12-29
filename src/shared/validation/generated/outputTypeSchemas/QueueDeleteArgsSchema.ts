import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueWhereUniqueInputSchema } from '../inputTypeSchemas/QueueWhereUniqueInputSchema'

export const QueueDeleteArgsSchema: z.ZodType<Omit<Prisma.QueueDeleteArgs, "select" | "include">> = z.object({
  where: QueueWhereUniqueInputSchema, 
}).strict();

export default QueueDeleteArgsSchema;
