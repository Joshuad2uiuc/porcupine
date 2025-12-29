import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemUpdateManyMutationInputSchema } from '../inputTypeSchemas/QueueItemUpdateManyMutationInputSchema'
import { QueueItemUncheckedUpdateManyInputSchema } from '../inputTypeSchemas/QueueItemUncheckedUpdateManyInputSchema'
import { QueueItemWhereInputSchema } from '../inputTypeSchemas/QueueItemWhereInputSchema'

export const QueueItemUpdateManyArgsSchema: z.ZodType<Prisma.QueueItemUpdateManyArgs> = z.object({
  data: z.union([ QueueItemUpdateManyMutationInputSchema, QueueItemUncheckedUpdateManyInputSchema ]),
  where: QueueItemWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default QueueItemUpdateManyArgsSchema;
