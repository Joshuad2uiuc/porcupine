import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowUpdateInputSchema } from '../inputTypeSchemas/FollowUpdateInputSchema'
import { FollowUncheckedUpdateInputSchema } from '../inputTypeSchemas/FollowUncheckedUpdateInputSchema'
import { FollowWhereUniqueInputSchema } from '../inputTypeSchemas/FollowWhereUniqueInputSchema'

export const FollowUpdateArgsSchema: z.ZodType<Omit<Prisma.FollowUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ FollowUpdateInputSchema, FollowUncheckedUpdateInputSchema ]),
  where: FollowWhereUniqueInputSchema, 
}).strict();

export default FollowUpdateArgsSchema;
