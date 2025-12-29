import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusWhereUniqueInputSchema } from '../inputTypeSchemas/UserContentStatusWhereUniqueInputSchema'
import { UserContentStatusCreateInputSchema } from '../inputTypeSchemas/UserContentStatusCreateInputSchema'
import { UserContentStatusUncheckedCreateInputSchema } from '../inputTypeSchemas/UserContentStatusUncheckedCreateInputSchema'
import { UserContentStatusUpdateInputSchema } from '../inputTypeSchemas/UserContentStatusUpdateInputSchema'
import { UserContentStatusUncheckedUpdateInputSchema } from '../inputTypeSchemas/UserContentStatusUncheckedUpdateInputSchema'

export const UserContentStatusUpsertArgsSchema: z.ZodType<Omit<Prisma.UserContentStatusUpsertArgs, "select" | "include">> = z.object({
  where: UserContentStatusWhereUniqueInputSchema, 
  create: z.union([ UserContentStatusCreateInputSchema, UserContentStatusUncheckedCreateInputSchema ]),
  update: z.union([ UserContentStatusUpdateInputSchema, UserContentStatusUncheckedUpdateInputSchema ]),
}).strict();

export default UserContentStatusUpsertArgsSchema;
