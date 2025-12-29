import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusCreateInputSchema } from '../inputTypeSchemas/UserContentStatusCreateInputSchema'
import { UserContentStatusUncheckedCreateInputSchema } from '../inputTypeSchemas/UserContentStatusUncheckedCreateInputSchema'

export const UserContentStatusCreateArgsSchema: z.ZodType<Omit<Prisma.UserContentStatusCreateArgs, "select" | "include">> = z.object({
  data: z.union([ UserContentStatusCreateInputSchema, UserContentStatusUncheckedCreateInputSchema ]),
}).strict();

export default UserContentStatusCreateArgsSchema;
