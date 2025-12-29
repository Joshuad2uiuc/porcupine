import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusWhereInputSchema } from '../inputTypeSchemas/UserContentStatusWhereInputSchema'

export const UserContentStatusDeleteManyArgsSchema: z.ZodType<Prisma.UserContentStatusDeleteManyArgs> = z.object({
  where: UserContentStatusWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default UserContentStatusDeleteManyArgsSchema;
