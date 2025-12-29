import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowCreateInputSchema } from '../inputTypeSchemas/FollowCreateInputSchema'
import { FollowUncheckedCreateInputSchema } from '../inputTypeSchemas/FollowUncheckedCreateInputSchema'

export const FollowCreateArgsSchema: z.ZodType<Omit<Prisma.FollowCreateArgs, "select" | "include">> = z.object({
  data: z.union([ FollowCreateInputSchema, FollowUncheckedCreateInputSchema ]),
}).strict();

export default FollowCreateArgsSchema;
