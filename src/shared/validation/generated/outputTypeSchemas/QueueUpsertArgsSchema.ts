import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueWhereUniqueInputSchema } from '../inputTypeSchemas/QueueWhereUniqueInputSchema'
import { QueueCreateInputSchema } from '../inputTypeSchemas/QueueCreateInputSchema'
import { QueueUncheckedCreateInputSchema } from '../inputTypeSchemas/QueueUncheckedCreateInputSchema'
import { QueueUpdateInputSchema } from '../inputTypeSchemas/QueueUpdateInputSchema'
import { QueueUncheckedUpdateInputSchema } from '../inputTypeSchemas/QueueUncheckedUpdateInputSchema'

export const QueueUpsertArgsSchema: z.ZodType<Omit<Prisma.QueueUpsertArgs, "select" | "include">> = z.object({
  where: QueueWhereUniqueInputSchema, 
  create: z.union([ QueueCreateInputSchema, QueueUncheckedCreateInputSchema ]),
  update: z.union([ QueueUpdateInputSchema, QueueUncheckedUpdateInputSchema ]),
}).strict();

export default QueueUpsertArgsSchema;
