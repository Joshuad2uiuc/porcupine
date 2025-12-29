import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusUpdateInputSchema } from '../inputTypeSchemas/UserContentStatusUpdateInputSchema'
import { UserContentStatusUncheckedUpdateInputSchema } from '../inputTypeSchemas/UserContentStatusUncheckedUpdateInputSchema'
import { UserContentStatusWhereUniqueInputSchema } from '../inputTypeSchemas/UserContentStatusWhereUniqueInputSchema'

export const UserContentStatusUpdateArgsSchema: z.ZodType<Omit<Prisma.UserContentStatusUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ UserContentStatusUpdateInputSchema, UserContentStatusUncheckedUpdateInputSchema ]),
  where: UserContentStatusWhereUniqueInputSchema, 
}).strict();

export default UserContentStatusUpdateArgsSchema;
