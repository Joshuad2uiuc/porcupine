import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueUpdateInputSchema } from '../inputTypeSchemas/QueueUpdateInputSchema'
import { QueueUncheckedUpdateInputSchema } from '../inputTypeSchemas/QueueUncheckedUpdateInputSchema'
import { QueueWhereUniqueInputSchema } from '../inputTypeSchemas/QueueWhereUniqueInputSchema'

export const QueueUpdateArgsSchema: z.ZodType<Omit<Prisma.QueueUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ QueueUpdateInputSchema, QueueUncheckedUpdateInputSchema ]),
  where: QueueWhereUniqueInputSchema, 
}).strict();

export default QueueUpdateArgsSchema;
