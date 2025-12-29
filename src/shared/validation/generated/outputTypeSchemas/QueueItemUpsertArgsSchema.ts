import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemWhereUniqueInputSchema } from '../inputTypeSchemas/QueueItemWhereUniqueInputSchema'
import { QueueItemCreateInputSchema } from '../inputTypeSchemas/QueueItemCreateInputSchema'
import { QueueItemUncheckedCreateInputSchema } from '../inputTypeSchemas/QueueItemUncheckedCreateInputSchema'
import { QueueItemUpdateInputSchema } from '../inputTypeSchemas/QueueItemUpdateInputSchema'
import { QueueItemUncheckedUpdateInputSchema } from '../inputTypeSchemas/QueueItemUncheckedUpdateInputSchema'

export const QueueItemUpsertArgsSchema: z.ZodType<Omit<Prisma.QueueItemUpsertArgs, "select" | "include">> = z.object({
  where: QueueItemWhereUniqueInputSchema, 
  create: z.union([ QueueItemCreateInputSchema, QueueItemUncheckedCreateInputSchema ]),
  update: z.union([ QueueItemUpdateInputSchema, QueueItemUncheckedUpdateInputSchema ]),
}).strict();

export default QueueItemUpsertArgsSchema;
