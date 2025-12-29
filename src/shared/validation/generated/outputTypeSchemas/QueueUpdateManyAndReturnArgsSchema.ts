import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueUpdateManyMutationInputSchema } from '../inputTypeSchemas/QueueUpdateManyMutationInputSchema'
import { QueueUncheckedUpdateManyInputSchema } from '../inputTypeSchemas/QueueUncheckedUpdateManyInputSchema'
import { QueueWhereInputSchema } from '../inputTypeSchemas/QueueWhereInputSchema'

export const QueueUpdateManyAndReturnArgsSchema: z.ZodType<Prisma.QueueUpdateManyAndReturnArgs> = z.object({
  data: z.union([ QueueUpdateManyMutationInputSchema, QueueUncheckedUpdateManyInputSchema ]),
  where: QueueWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default QueueUpdateManyAndReturnArgsSchema;
