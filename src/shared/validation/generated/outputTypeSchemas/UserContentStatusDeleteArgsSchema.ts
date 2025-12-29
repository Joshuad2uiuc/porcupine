import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusWhereUniqueInputSchema } from '../inputTypeSchemas/UserContentStatusWhereUniqueInputSchema'

export const UserContentStatusDeleteArgsSchema: z.ZodType<Omit<Prisma.UserContentStatusDeleteArgs, "select" | "include">> = z.object({
  where: UserContentStatusWhereUniqueInputSchema, 
}).strict();

export default UserContentStatusDeleteArgsSchema;
