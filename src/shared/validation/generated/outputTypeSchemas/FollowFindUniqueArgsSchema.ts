import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowWhereUniqueInputSchema } from '../inputTypeSchemas/FollowWhereUniqueInputSchema'

export const FollowFindUniqueArgsSchema: z.ZodType<Omit<Prisma.FollowFindUniqueArgs, "select" | "include">> = z.object({
  where: FollowWhereUniqueInputSchema, 
}).strict();

export default FollowFindUniqueArgsSchema;
