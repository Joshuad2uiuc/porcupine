import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusWhereUniqueInputSchema } from '../inputTypeSchemas/UserContentStatusWhereUniqueInputSchema'

export const UserContentStatusFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.UserContentStatusFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: UserContentStatusWhereUniqueInputSchema, 
}).strict();

export default UserContentStatusFindUniqueOrThrowArgsSchema;
