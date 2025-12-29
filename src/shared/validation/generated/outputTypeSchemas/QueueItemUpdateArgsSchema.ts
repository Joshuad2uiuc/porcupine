import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemUpdateInputSchema } from '../inputTypeSchemas/QueueItemUpdateInputSchema'
import { QueueItemUncheckedUpdateInputSchema } from '../inputTypeSchemas/QueueItemUncheckedUpdateInputSchema'
import { QueueItemWhereUniqueInputSchema } from '../inputTypeSchemas/QueueItemWhereUniqueInputSchema'

export const QueueItemUpdateArgsSchema: z.ZodType<Omit<Prisma.QueueItemUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ QueueItemUpdateInputSchema, QueueItemUncheckedUpdateInputSchema ]),
  where: QueueItemWhereUniqueInputSchema, 
}).strict();

export default QueueItemUpdateArgsSchema;
