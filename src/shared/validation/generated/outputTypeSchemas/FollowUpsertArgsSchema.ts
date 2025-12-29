import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowWhereUniqueInputSchema } from '../inputTypeSchemas/FollowWhereUniqueInputSchema'
import { FollowCreateInputSchema } from '../inputTypeSchemas/FollowCreateInputSchema'
import { FollowUncheckedCreateInputSchema } from '../inputTypeSchemas/FollowUncheckedCreateInputSchema'
import { FollowUpdateInputSchema } from '../inputTypeSchemas/FollowUpdateInputSchema'
import { FollowUncheckedUpdateInputSchema } from '../inputTypeSchemas/FollowUncheckedUpdateInputSchema'

export const FollowUpsertArgsSchema: z.ZodType<Omit<Prisma.FollowUpsertArgs, "select" | "include">> = z.object({
  where: FollowWhereUniqueInputSchema, 
  create: z.union([ FollowCreateInputSchema, FollowUncheckedCreateInputSchema ]),
  update: z.union([ FollowUpdateInputSchema, FollowUncheckedUpdateInputSchema ]),
}).strict();

export default FollowUpsertArgsSchema;
