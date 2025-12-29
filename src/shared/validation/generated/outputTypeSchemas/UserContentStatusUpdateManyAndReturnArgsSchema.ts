import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusUpdateManyMutationInputSchema } from '../inputTypeSchemas/UserContentStatusUpdateManyMutationInputSchema'
import { UserContentStatusUncheckedUpdateManyInputSchema } from '../inputTypeSchemas/UserContentStatusUncheckedUpdateManyInputSchema'
import { UserContentStatusWhereInputSchema } from '../inputTypeSchemas/UserContentStatusWhereInputSchema'

export const UserContentStatusUpdateManyAndReturnArgsSchema: z.ZodType<Prisma.UserContentStatusUpdateManyAndReturnArgs> = z.object({
  data: z.union([ UserContentStatusUpdateManyMutationInputSchema, UserContentStatusUncheckedUpdateManyInputSchema ]),
  where: UserContentStatusWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default UserContentStatusUpdateManyAndReturnArgsSchema;
