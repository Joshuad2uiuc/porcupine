import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowUpdateManyMutationInputSchema } from '../inputTypeSchemas/FollowUpdateManyMutationInputSchema'
import { FollowUncheckedUpdateManyInputSchema } from '../inputTypeSchemas/FollowUncheckedUpdateManyInputSchema'
import { FollowWhereInputSchema } from '../inputTypeSchemas/FollowWhereInputSchema'

export const FollowUpdateManyAndReturnArgsSchema: z.ZodType<Prisma.FollowUpdateManyAndReturnArgs> = z.object({
  data: z.union([ FollowUpdateManyMutationInputSchema, FollowUncheckedUpdateManyInputSchema ]),
  where: FollowWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default FollowUpdateManyAndReturnArgsSchema;
