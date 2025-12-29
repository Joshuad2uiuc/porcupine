import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowWhereUniqueInputSchema } from '../inputTypeSchemas/FollowWhereUniqueInputSchema'

export const FollowDeleteArgsSchema: z.ZodType<Omit<Prisma.FollowDeleteArgs, "select" | "include">> = z.object({
  where: FollowWhereUniqueInputSchema, 
}).strict();

export default FollowDeleteArgsSchema;
