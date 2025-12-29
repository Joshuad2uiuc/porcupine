import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowWhereUniqueInputSchema } from '../inputTypeSchemas/FollowWhereUniqueInputSchema'

export const FollowFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.FollowFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: FollowWhereUniqueInputSchema, 
}).strict();

export default FollowFindUniqueOrThrowArgsSchema;
