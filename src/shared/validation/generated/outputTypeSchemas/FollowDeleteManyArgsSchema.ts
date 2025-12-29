import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowWhereInputSchema } from '../inputTypeSchemas/FollowWhereInputSchema'

export const FollowDeleteManyArgsSchema: z.ZodType<Prisma.FollowDeleteManyArgs> = z.object({
  where: FollowWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default FollowDeleteManyArgsSchema;
