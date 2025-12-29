import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusWhereUniqueInputSchema } from '../inputTypeSchemas/UserContentStatusWhereUniqueInputSchema'

export const UserContentStatusFindUniqueArgsSchema: z.ZodType<Omit<Prisma.UserContentStatusFindUniqueArgs, "select" | "include">> = z.object({
  where: UserContentStatusWhereUniqueInputSchema, 
}).strict();

export default UserContentStatusFindUniqueArgsSchema;
